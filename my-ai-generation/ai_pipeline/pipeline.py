import amazon_upload
import amazon_download
import vid_gen
from comfy_flux_custom_ltxv_v1 import main
import json
from dotenv import load_dotenv
import os

load_dotenv()

client_choice = "4th_july"

#template selection
with open('templates.json') as f:
    templates = json.load(f)


print(templates.keys())

model_name = ""
pic_pos_prompt = ""
pic_neg_prompt = ""
vid_pos_prompt = ""
vid_neg_prompt = ""

for template in templates.keys():
    if client_choice not in template:
        continue
    else:
        model_name = templates.get(template, {}).get("model_name")
        pic_pos_prompt = templates.get(template, {}).get("pic_pos_prompt")
        pic_neg_prompt = templates.get(template, {}).get("pic_neg_prompt")
        vid_pos_prompt = templates.get(template, {}).get("vid_pos_prompt")
        vid_neg_prompt = templates.get(template, {}).get("vid_neg_prompt")
        break

print(model_name, "\n", vid_neg_prompt)

if model_name == "":
    sys.exit("bad template")

access = os.getenv("AWS_ACCESS_KEY")
secret = os.getenv("AWS_SECRET_KEY")
object = 'house.jpeg'
region_name = os.getenv("AWS_REGION")
bucket_name = os.getenv("AWS_BUCKET_NAME")

client_img_name = amazon_download.img_download(access_key=access, secret_key=secret, object=object, region_name=region_name, bucket_name=bucket_name)

main(init_img=client_img_name, model_name=model_name, pic_pos_prompt=pic_pos_prompt, pic_neg_prompt=pic_neg_prompt, vid_pos_prompt=vid_pos_prompt, vid_neg_prompt=vid_neg_prompt)

video_name = vid_gen.video_gen(client_img_name)

video_link = amazon_upload.vid_upload(video_name, access_key=access, secret_key=secret, region_name=region_name, bucket_name=bucket_name)
