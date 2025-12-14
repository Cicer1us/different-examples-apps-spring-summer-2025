export HF_HUB_ENABLE_HF_TRANSFER=1
#controlnet
if [ ! -f ${PWD}/ComfyUI/models/controlnet/flux-canny-controlnet-v3.safetensors ]
then
huggingface-cli download XLabs-AI/flux-controlnet-canny-v3 flux-canny-controlnet-v3.safetensors --local-dir "${PWD}/ComfyUI/models/controlnet/"
fi
#segmentation model
if [ ! -f ${PWD}/yolobest.pt ]
then
huggingface-cli download MLamateur/yolohouse yolobest.pt --local-dir "${PWD}"
fi
#image models (one or multiple)
if [ ! -f ${PWD}/ComfyUI/models/unet/flaglumi_4th_july_decorated_house_v1.safetensors ]
then
huggingface-cli download Yehorr/flaglumi_4th_july_decorated_house_v1 flaglumi_4th_july_decorated_house_v1.safetensors --local-dir "${PWD}/ComfyUI/models/unet/"
fi
if [ ! -f ${PWD}/ComfyUI/models/unet/l1bertlum1_4th_july_decorated_house_v2.safetensors ]
then
huggingface-cli download Yehorr/l1bertlum1_4th_july_decorated_house_v2 l1bertlum1_4th_july_decorated_house_v2.safetensors --local-dir "${PWD}/ComfyUI/models/unet/"
fi
#vae
if [ ! -f ${PWD}/ComfyUI/models/vae/ae.safetensors ]
then
huggingface-cli download lovis93/testllm ae.safetensors --local-dir "${PWD}/ComfyUI/models/vae/"
fi
#clip
if [ ! -f ${PWD}/ComfyUI/models/text_encoders/t5xxl_fp16.safetensors ]
then
huggingface-cli download comfyanonymous/flux_text_encoders t5xxl_fp16.safetensors --local-dir "${PWD}/ComfyUI/models/text_encoders/"
fi
if [ ! -f ${PWD}/ComfyUI/models/text_encoders/clip_l.safetensors ]
then
huggingface-cli download comfyanonymous/flux_text_encoders clip_l.safetensors --local-dir "${PWD}/ComfyUI/models/text_encoders/"
fi
#video
if [ ! -f ${PWD}/ComfyUI/models/checkpoints/ltx-video-2b-v0.9.safetensors ]
then
huggingface-cli download Lightricks/LTX-Video ltx-video-2b-v0.9.safetensors --local-dir "${PWD}/ComfyUI/models/checkpoints/"
fi