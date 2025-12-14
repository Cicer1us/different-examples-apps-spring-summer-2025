# prod
# gcloud functions deploy generate_veo_video_prod \
#   --runtime python311 \
#   --trigger-http \
#   --entry-point main \
#   --env-vars-file .env.yaml \
#   --timeout 3600s \
#   --source=.

gcloud functions deploy generate_veo_video_stage \
  --runtime python311 \
  --trigger-http \
  --entry-point main \
  --env-vars-file .env.yaml \
  --timeout 3600s \
  --source=.