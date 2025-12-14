import boto3
import concurrent.futures
import os


def upload_part(part_number, chunk, BUCKET_NAME, KEY, upload_id, s3):
    """Uploads a single part to S3."""
    response = s3.upload_part(
        Bucket=BUCKET_NAME,
        Key=KEY,
        PartNumber=part_number,
        UploadId=upload_id,
        Body=chunk,
    )
    return {"PartNumber": part_number, "ETag": response["ETag"]}


def vid_upload(vid, access_key, secret_key, region_name, bucket_name):
    s3 = boto3.client(
        "s3",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region_name,
    )

    BUCKET_NAME = bucket_name
    KEY = vid
    PART_SIZE = 5 * 1024 * 1024  # 5MB minimum chunk size

    response = s3.create_multipart_upload(Bucket=BUCKET_NAME, Key=KEY)
    upload_id = response["UploadId"]
    parts = []

    try:
        video_stream = open(KEY, "rb")
        part_number = 1

        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
            futures = {}

            while True:
                chunk = video_stream.read(PART_SIZE)
                if not chunk:
                    break

                futures[executor.submit(upload_part, part_number, chunk, BUCKET_NAME, KEY, upload_id, s3)] = part_number
                part_number += 1

            for future in concurrent.futures.as_completed(futures):
                parts.append(future.result())

        if parts:
            s3.complete_multipart_upload(
                Bucket=BUCKET_NAME,
                Key=KEY,
                UploadId=upload_id,
                MultipartUpload={"Parts": sorted(parts, key=lambda x: x["PartNumber"])}
            )
            file_url = f"https://{BUCKET_NAME}.s3.{s3.meta.region_name}.amazonaws.com/{KEY}"
            print(file_url)
            os.remove("1.jpg")
            os.remove("ComfyUI/input/1.jpg")
            os.remove("1.gif")

    except Exception as e:
        s3.abort_multipart_upload(Bucket=BUCKET_NAME, Key=KEY, UploadId=upload_id)
        print("Upload failed:", e)