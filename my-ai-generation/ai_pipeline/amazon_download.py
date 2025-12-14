from PIL import Image
import boto3
import io

def img_download(access_key, secret_key, object, region_name, bucket_name):
    s3 = boto3.client(
        "s3",
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name=region_name,
    )


    file_stream = io.BytesIO()
    s3.download_fileobj(Bucket=bucket_name, Key=object, Fileobj=file_stream)
    file_stream.seek(0)
    img = Image.open(file_stream)
    client_img_name = "1.jpg"
    
    img.save(client_img_name)
    img.save("ComfyUI/input/"+client_img_name)
    return client_img_name
