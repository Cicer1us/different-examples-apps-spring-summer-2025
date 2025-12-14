# curl -X POST https://us-central1-lumenex.cloudfunctions.net/generate_veo_video \
#   -H "Authorization: Bearer $(gcloud auth print-identity-token)" \
#   -H "Content-Type: application/json" \
#   -d '{
#         "image_name": "sceletons6-bg-removed.png",
#         "output_name": "veo_cloud_run_output",
#         "prompt": "sceletons move their hands on the house. the house remains completely still. the camera is fixed and absolutely static. locked shot. no camera motion. the house stays centered in the frame for the entire video.",
#         "negative_prompt": "camera motion, zoom, pan, tilt, dolly, tracking shot, angle changes, scene transitions, jump cuts, shaky cam, handheld camera, perspective shifts, reframing, dynamic framing, rotating view, lens distortion"
#       }'
curl -X POST https://us-central1-lumenex.cloudfunctions.net/generate-veo-video-1 \
  -H "Authorization: Bearer $(gcloud auth print-identity-token)" \
  -H "Content-Type: application/json" \
  -d '{
        "image_name": "sceletons6-bg-removed.png",
        "output_name": "veo_cloud_run_output",
        "prompt": "sceletons move their hands on the house. the house remains completely still. the camera is fixed and absolutely static. locked shot. no camera motion. the house stays centered in the frame for the entire video.",
        "negative_prompt": "camera motion, zoom, pan, tilt, dolly, tracking shot, angle changes, scene transitions, jump cuts, shaky cam, handheld camera, perspective shifts, reframing, dynamic framing, rotating view, lens distortion"
      }'