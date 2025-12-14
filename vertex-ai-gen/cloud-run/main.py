import os
from dotenv import load_dotenv
from google import genai
from google.genai.types import GenerateVideosConfig, Image
from flask import Request
import time
import logging

logging.basicConfig(level=logging.INFO)


def main(request: Request):
    """
    HTTP-triggered Cloud Function to generate a video using Veo.
    Expects a JSON payload:
    {
        "image_name": "my-image.png",
        "output_name": "my-video-output",
        "prompt": "Your custom video description here.",
        "negative_prompt": "Negative prompt to avoid certain content."
    }
    """
    try:
        load_dotenv()

        client = genai.Client(
            vertexai=True,
            project=os.getenv("GOOGLE_CLOUD_PROJECT"),
            location=os.getenv("GOOGLE_CLOUD_LOCATION"),
        )

        data = request.get_json(silent=True)
        if not data:
            return {"error": "Missing JSON body"}, 400

        image_name = data.get("image_name")
        prompt = data.get("prompt")
        output_name = data.get("output_name")
        negative_prompt = data.get("negative_prompt")

        if not image_name or not prompt or not output_name or not negative_prompt:
            return {
                "error": "Missing required fields 'image_name' or 'prompt' or 'output_name' or 'negative_prompt'."
            }, 400

        gcs_uri = os.getenv("GCS_URI")

        operation = client.models.generate_videos(
            model="veo-2.0-generate-001",
            prompt=prompt,
            image=Image(
                gcs_uri=f"{gcs_uri}/{image_name}",
                mime_type="image/png",
            ),
            config=GenerateVideosConfig(
                negative_prompt=negative_prompt,
                number_of_videos=1,
                duration_seconds=5,
                enhance_prompt=True,
                aspect_ratio="16:9",
                resolution="720p",
                output_gcs_uri=f"{gcs_uri}/{output_name}",
            ),
        )

        # Poll until done
        while not operation.done:
            time.sleep(5)
            operation = client.operations.get(operation)

        print("Operation result:", operation)

        generated_videos = operation.response.generated_videos or []

        serized_videos = [
            {
                "uri": gen_video.video.uri,
            }
            for gen_video in generated_videos
        ]

        return {"generated_videos": serized_videos}

    except Exception as e:
        return {"error": str(e)}, 500
