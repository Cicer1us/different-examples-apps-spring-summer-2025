git clone https://github.com/comfyanonymous/ComfyUI.git
cd ComfyUI
python -m venv venv
source venv/bin/activate
pip install -r "requirements.txt"
pip install huggingface-hub[cli] hf_transfer
export HF_HUB_ENABLE_HF_TRANSFER=1

#video
if [ ! -f models/text_encoders/t5xxl_fp16.safetensors ]; then
  huggingface-cli download comfyanonymous/flux_text_encoders t5xxl_fp16.safetensors --local-dir "${PWD}/models/text_encoders/"
fi
if [ ! -f models/checkpoints/ltx-video-2b-v0.9.safetensors ]; then
  huggingface-cli download Lightricks/LTX-Video ltx-video-2b-v0.9.safetensors --local-dir "${PWD}/models/checkpoints/"
fi

#image models
if [ ! -f models/diffusion_models/flaglumi_4th_july_decorated_house_v1.safetensors ]; then
  huggingface-cli download Yehorr/flaglumi_4th_july_decorated_house_v1 flaglumi_4th_july_decorated_house_v1.safetensors --local-dir "${PWD}/models/diffusion_models/"
fi
if [ ! -f models/diffusion_models/l1bertlum1_4th_july_decorated_house_v2.safetensors ]; then
  huggingface-cli download Yehorr/l1bertlum1_4th_july_decorated_house_v2 l1bertlum1_4th_july_decorated_house_v2.safetensors --local-dir "${PWD}/models/diffusion_models/"
fi
python main.py
