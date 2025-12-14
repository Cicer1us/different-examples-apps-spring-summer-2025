import google.auth
import google.auth.transport.requests

from google.oauth2 import service_account
from dotenv import load_dotenv
import os
from get_path import get_absolute_path_from_relative
import requests
import tempfile
from google.cloud import storage as gcs_storage
import boto3
import uuid

load_dotenv()


class SingletonBase:
    _instance = None
    _initialized = False

    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(SingletonBase, cls).__new__(cls)
        return cls._instance

    def __init__(self, *args, **kwargs):
        if not self._initialized:
            self._initialize(*args, **kwargs)
            self._initialized = True

    def _initialize(self, *args, **kwargs):
        pass


class GCSStorageClientSingleton(SingletonBase):
    def _initialize(self, service_account_file):

        if service_account_file is None:
            raise ValueError("Service account file must be provided.")

        self.client = gcs_storage.Client(
            credentials=service_account.Credentials.from_service_account_file(
                filename=service_account_file
            )
        )


class Boto3ClientSingleton(SingletonBase):
    def _initialize(self, access_key=None, secret_key=None, region_name=None):

        if access_key is None or secret_key is None or region_name is None:
            raise ValueError("AWS credentials and region must be provided.")

        self.client = boto3.client(
            "s3",
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
            region_name=region_name,
        )


def get_idToken_from_serviceaccount(json_credential_path: str, target_audience: str):

    # Obtain the id token by providing the json file path and target audience.
    credentials = service_account.IDTokenCredentials.from_service_account_file(
        filename=json_credential_path, target_audience=target_audience
    )

    request = google.auth.transport.requests.Request()
    credentials.refresh(request)

    return credentials.token


def call_generate_veo_video(identity_token: str):
    url = os.getenv("CLOUD_RUN_FUNCTION_URL")
    if url is None:
        raise ValueError("CLOUD_RUN_FUNCTION_URL environment variable not set.")

    headers = {
        "Authorization": f"Bearer {identity_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "image_name": "zombiehouse-4.png",
        "output_name": "veo_cloud_run_output",
        "prompt": "4K house with zombiels slowly move their hands. Locked camera. Negative prompt: camera pan, camera zoom",
    }

    response = requests.post(url, headers=headers, json=payload)

    return response.text


def upload_file_to_gcs_bucket(bucket_name: str, file_path: str):

    client = GCSStorageClientSingleton(
        service_account_file=get_absolute_path_from_relative(
            os.getenv("SERVICE_ACCOUNT_FILE_NAME")
        )
    )
    bucket = client.bucket(bucket_name)
    blob = bucket.blob(os.path.basename(file_path))

    blob.upload_from_filename(file_path)
    file_url = blob.public_url
    return file_url


def download_file_from_gcs_bucket(
    bucket_name: str, blob_name: str, destination_file_name: str
):
    client = GCSStorageClientSingleton(
        service_account_file=get_absolute_path_from_relative(
            os.getenv("SERVICE_ACCOUNT_FILE_NAME")
        )
    )
    bucket = client.bucket(bucket_name)
    blob = bucket.blob(blob_name)

    blob.download_to_filename(destination_file_name)
    return destination_file_name


def gcs_to_s3(
    gcs_bucket_name: str,
    gcs_blob_name: str,
    s3_bucket_name: str,
    s3_key: str,
    gcs_service_account_path: str,
    aws_access_key: str,
    aws_secret_key: str,
    aws_region: str,
) -> str:
    gcs_client = GCSStorageClientSingleton(
        service_account_file=get_absolute_path_from_relative(gcs_service_account_path)
    ).client

    bucket = gcs_client.bucket(gcs_bucket_name)
    blob = bucket.blob(gcs_blob_name)

    s3_client = Boto3ClientSingleton(
        access_key=aws_access_key,
        secret_key=aws_secret_key,
        region_name=aws_region,
    ).client

    with tempfile.NamedTemporaryFile() as temp_file:
        blob.download_to_filename(temp_file.name)
        s3_client.upload_file(temp_file.name, s3_bucket_name, s3_key)

        print(f"Transferred {gcs_blob_name} from GCS to {s3_key} in S3.")
        file_url = f"https://{s3_bucket_name}.s3.{aws_region}.amazonaws.com/{s3_key}"
        return file_url


def s3_to_gcs(
    s3_bucket_name: str,
    s3_key: str,
    gcs_bucket_name: str,
    gcs_blob_name: str,
    gcs_service_account_path: str,
    aws_access_key: str,
    aws_secret_key: str,
    aws_region: str,
) -> str:
    s3_client = Boto3ClientSingleton(
        access_key=aws_access_key,
        secret_key=aws_secret_key,
        region_name=aws_region,
    ).client

    gcs_client = GCSStorageClientSingleton(
        service_account_file=get_absolute_path_from_relative(gcs_service_account_path)
    ).client

    with tempfile.NamedTemporaryFile() as temp_file:
        s3_client.download_file(s3_bucket_name, s3_key, temp_file.name)
        bucket = gcs_client.bucket(gcs_bucket_name)
        blob = bucket.blob(gcs_blob_name)
        blob.upload_from_filename(temp_file.name)

        print(f"Transferred {s3_key} from S3 to {gcs_blob_name} in GCS.")
        return blob.public_url


if __name__ == "__main__":
    service_account_file_name = os.getenv("SERVICE_ACCOUNT_FILE_NAME")
    if service_account_file_name is None:
        raise ValueError("SERVICE_ACCOUNT_FILE_NAME environment variable not set.")

    json_credential_path = get_absolute_path_from_relative(service_account_file_name)
    if json_credential_path is None:
        raise ValueError("JSON credential path not found.")

    target_audience = os.getenv("API_URL")
    if target_audience is None:
        raise ValueError("API_URL environment variable not set.")

    token = get_idToken_from_serviceaccount(json_credential_path, target_audience)

    bucket_name = os.getenv("BUCKET_NAME")
    if bucket_name is None:
        raise ValueError("BUCKET_NAME environment variable not set.")

    local_image = "0115ab1a-e345-440f-b6ae-b64da4b8f9c9_00001_.png"

    generated_veo_video_to_upload_to_bucket = (
        "veo_cloud_run_output/8505234459071539052/sample_0.mp4"
    )

    file_url = gcs_to_s3(
        gcs_bucket_name=bucket_name,
        gcs_blob_name=generated_veo_video_to_upload_to_bucket,
        s3_bucket_name=os.getenv("AWS_BUCKET_NAME"),
        s3_key=f"generation_results/{uuid.uuid4()}.mp4",
        gcs_service_account_path=service_account_file_name,
        aws_access_key=os.getenv("AWS_ACCESS_KEY"),
        aws_secret_key=os.getenv("AWS_SECRET_KEY"),
        aws_region=os.getenv("AWS_REGION"),
    )

    print(f"File transferred from GCS to S3: {file_url}")

    # public_url = upload_file_to_bucket(
    #     bucket_name=bucket_name,
    #     file_path=get_absolute_path_from_relative(
    #         "0115ab1a-e345-440f-b6ae-b64da4b8f9c9_00001_.png"
    #     ),
    # )
    # print(f"File uploaded to bucket: {public_url}")

    # local_file_path = download_file_from_bucket(
    #     bucket_name=bucket_name,
    #     blob_name="0115ab1a-e345-440f-b6ae-b64da4b8f9c9_00001_.png",
    #     destination_file_name="downloaded_image.png",
    # )

    # print(f"File downloaded from bucket to: {local_file_path}")

    # response = call_generate_veo_video(token)
    # from at least 4 generated videos, 1 shoud be static 100%
    # print("Response: ", response)
    # {"generated_videos":[{"uri":"gs://generation-bucket-2ku3c8a/veo_cloud_run_output/8505234459071539052/sample_0.mp4"}]}
    # public url
    # https://storage.googleapis.com/generation-bucket-2ku3c8a/veo_cloud_run_output/8505234459071539052/sample_0.mp4
