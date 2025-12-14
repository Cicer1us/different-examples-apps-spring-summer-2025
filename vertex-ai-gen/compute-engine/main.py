import os
import asyncio
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai
from google.genai.types import GenerateVideosConfig, Image

load_dotenv()

app = FastAPI()

client = genai.Client(
    vertexai=True,
    project=os.getenv("GOOGLE_CLOUD_PROJECT"),
    location=os.getenv("GOOGLE_CLOUD_LOCATION"),
)


class GenerateRequest(BaseModel):
    image_name: str
    prompt: str
    output_name: str


@app.post("/generate-video")
async def generate_video(body: GenerateRequest):
    try:
        gcs_uri = os.getenv("GCS_URI")
        if not gcs_uri:
            raise HTTPException(
                status_code=500, detail="Missing GCS_URI in environment variables"
            )

        prompt, image_name, output_name = body.prompt, body.image_name, body.output_name

        if not image_name or not prompt or not output_name:
            raise HTTPException(status_code=400, detail="Missing required fields.")

        operation = client.models.generate_videos(
            model="veo-2.0-generate-001",
            prompt=prompt,
            image=Image(
                gcs_uri=f"{gcs_uri}/{image_name}",
                mime_type="image/png",
            ),
            config=GenerateVideosConfig(
                number_of_videos=1,
                duration_seconds=5,
                enhance_prompt=True,
                aspect_ratio="16:9",
                output_gcs_uri=f"{gcs_uri}/{output_name}",
            ),
        )

        # Poll until done
        while not operation.done:
            await asyncio.sleep(2)
            operation = client.operations.get(operation)

        generated_videos = operation.response.generated_videos or []

        serized_videos = [
            {
                "uri": gen_video.video.uri,
            }
            for gen_video in generated_videos
        ]

        return {"generated_videos": serized_videos}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8080))
    uvicorn.run("main:app", host="0.0.0.0", port=port, log_level="info")
