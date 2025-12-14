gcloud functions deploy generate_veo_video \
  --runtime python311 \
  --trigger-http \
  --entry-point main \
  --env-vars-file .env.yaml \
  --timeout 3600s \
  --source=.