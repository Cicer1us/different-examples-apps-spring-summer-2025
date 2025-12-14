import os
import random
import sys
from typing import Sequence, Mapping, Any, Union
import torch


def get_value_at_index(obj: Union[Sequence, Mapping], index: int) -> Any:
    """Returns the value at the given index of a sequence or mapping.

    If the object is a sequence (like list or string), returns the value at the given index.
    If the object is a mapping (like a dictionary), returns the value at the index-th key.

    Some return a dictionary, in these cases, we look for the "results" key

    Args:
        obj (Union[Sequence, Mapping]): The object to retrieve the value from.
        index (int): The index of the value to retrieve.

    Returns:
        Any: The value at the given index.

    Raises:
        IndexError: If the index is out of bounds for the object and the object is not a mapping.
    """
    try:
        return obj[index]
    except KeyError:
        return obj["result"][index]


def find_path(name: str, path: str = None) -> str:
    """
    Recursively looks at parent folders starting from the given path until it finds the given name.
    Returns the path as a Path object if found, or None otherwise.
    """
    # If no path is given, use the current working directory
    if path is None:
        path = os.getcwd()

    # Check if the current directory contains the name
    if name in os.listdir(path):
        path_name = os.path.join(path, name)
        print(f"{name} found: {path_name}")
        return path_name

    # Get the parent directory
    parent_directory = os.path.dirname(path)

    # If the parent directory is the same as the current directory, we've reached the root and stop the search
    if parent_directory == path:
        return None

    # Recursively call the function with the parent directory
    return find_path(name, parent_directory)


def add_comfyui_directory_to_sys_path() -> None:
    """
    Add 'ComfyUI' to the sys.path
    """
    comfyui_path = find_path("ComfyUI")
    if comfyui_path is not None and os.path.isdir(comfyui_path):
        sys.path.append(comfyui_path)
        print(f"'{comfyui_path}' added to sys.path")


def add_extra_model_paths() -> None:
    """
    Parse the optional extra_model_paths.yaml file and add the parsed paths to the sys.path.
    """
    try:
        from main import load_extra_path_config
    except ImportError:
        print(
            "Could not import load_extra_path_config from main.py. Looking in utils.extra_config instead."
        )
        from utils.extra_config import load_extra_path_config

    extra_model_paths = find_path("extra_model_paths.yaml")

    if extra_model_paths is not None:
        load_extra_path_config(extra_model_paths)
    else:
        print("Could not find the extra_model_paths config file.")


add_comfyui_directory_to_sys_path()
add_extra_model_paths()


def import_custom_nodes() -> None:
    """Find all custom nodes in the custom_nodes folder and add those node objects to NODE_CLASS_MAPPINGS

    This function sets up a new asyncio event loop, initializes the PromptServer,
    creates a PromptQueue, and initializes the custom nodes.
    """
    import asyncio
    import execution
    from nodes import init_extra_nodes
    import server

    # Creating a new event loop and setting it as the default loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)

    # Creating an instance of PromptServer with the loop
    server_instance = server.PromptServer(loop)
    execution.PromptQueue(server_instance)

    # Initializing custom nodes
    init_extra_nodes()


from nodes import NODE_CLASS_MAPPINGS


def main(init_img, model_name, pic_pos_prompt, pic_neg_prompt, vid_pos_prompt, vid_neg_prompt):
    import_custom_nodes()
    with torch.inference_mode():
        emptysd3latentimage = NODE_CLASS_MAPPINGS["EmptySD3LatentImage"]()
        emptysd3latentimage_5 = emptysd3latentimage.generate(
            width=768, height=512, batch_size=1
        )

        dualcliploader = NODE_CLASS_MAPPINGS["DualCLIPLoader"]()
        dualcliploader_123 = dualcliploader.load_clip(
            clip_name1="clip_l.safetensors",
            clip_name2="t5xxl_fp16.safetensors",
            type="flux",
            device="default",
        )

        cliptextencode = NODE_CLASS_MAPPINGS["CLIPTextEncode"]()
        cliptextencode_6 = cliptextencode.encode(
            text=pic_pos_prompt,
            clip=get_value_at_index(dualcliploader_123, 0),
        )

        cliptextencode_7 = cliptextencode.encode(
            text=pic_neg_prompt,
            clip=get_value_at_index(dualcliploader_123, 0),
        )

        controlnetloader = NODE_CLASS_MAPPINGS["ControlNetLoader"]()
        controlnetloader_102 = controlnetloader.load_controlnet(
            control_net_name="flux-canny-controlnet-v3.safetensors"
        )

        cliploader = NODE_CLASS_MAPPINGS["CLIPLoader"]()
        cliploader_104 = cliploader.load_clip(
            clip_name="t5xxl_fp16.safetensors", type="ltxv", device="default"
        )

        checkpointloadersimple = NODE_CLASS_MAPPINGS["CheckpointLoaderSimple"]()
        checkpointloadersimple_106 = checkpointloadersimple.load_checkpoint(
            ckpt_name="ltx-video-2b-v0.9.safetensors"
        )

        cliptextencode_107 = cliptextencode.encode(
            text=vid_pos_prompt,
            clip=get_value_at_index(cliploader_104, 0),
        )

        cliptextencode_108 = cliptextencode.encode(
            text=vid_neg_prompt,
            clip=get_value_at_index(cliploader_104, 0),
        )

        ksamplerselect = NODE_CLASS_MAPPINGS["KSamplerSelect"]()
        ksamplerselect_110 = ksamplerselect.get_sampler(sampler_name="euler")

        loadimage = NODE_CLASS_MAPPINGS["LoadImage"]()
        loadimage_116 = loadimage.load_image(image=str(init_img))

        vaeloader = NODE_CLASS_MAPPINGS["VAELoader"]()
        vaeloader_118 = vaeloader.load_vae(vae_name="ae.safetensors")

        unetloader = NODE_CLASS_MAPPINGS["UNETLoader"]()
        unetloader_119 = unetloader.load_unet(
            unet_name=model_name,
            weight_dtype="default",
        )

        canny = NODE_CLASS_MAPPINGS["Canny"]()
        controlnetapplyadvanced = NODE_CLASS_MAPPINGS["ControlNetApplyAdvanced"]()
        ksampleradvanced = NODE_CLASS_MAPPINGS["KSamplerAdvanced"]()
        vaedecode = NODE_CLASS_MAPPINGS["VAEDecode"]()
        ltxvimgtovideo = NODE_CLASS_MAPPINGS["LTXVImgToVideo"]()
        ltxvscheduler = NODE_CLASS_MAPPINGS["LTXVScheduler"]()
        ltxvconditioning = NODE_CLASS_MAPPINGS["LTXVConditioning"]()
        samplercustom = NODE_CLASS_MAPPINGS["SamplerCustom"]()
        saveanimatedwebp = NODE_CLASS_MAPPINGS["SaveAnimatedWEBP"]()
        saveimage = NODE_CLASS_MAPPINGS["SaveImage"]()

        for q in range(1):
            canny_101 = canny.detect_edge(
                low_threshold=0.4000000000000001,
                high_threshold=0.8000000000000002,
                image=get_value_at_index(loadimage_116, 0),
            )

            controlnetapplyadvanced_103 = controlnetapplyadvanced.apply_controlnet(
                strength=1.0000000000000002,
                start_percent=0,
                end_percent=1,
                positive=get_value_at_index(cliptextencode_6, 0),
                negative=get_value_at_index(cliptextencode_7, 0),
                control_net=get_value_at_index(controlnetloader_102, 0),
                image=get_value_at_index(canny_101, 0),
                vae=get_value_at_index(vaeloader_118, 0),
            )

            ksampleradvanced_117 = ksampleradvanced.sample(
                add_noise="enable",
                noise_seed=random.randint(1, 2**64),
                steps=20,
                cfg=8,
                sampler_name="euler",
                scheduler="normal",
                start_at_step=0,
                end_at_step=10000,
                return_with_leftover_noise="disable",
                model=get_value_at_index(unetloader_119, 0),
                positive=get_value_at_index(controlnetapplyadvanced_103, 0),
                negative=get_value_at_index(controlnetapplyadvanced_103, 1),
                latent_image=get_value_at_index(emptysd3latentimage_5, 0),
            )

            vaedecode_8 = vaedecode.decode(
                samples=get_value_at_index(ksampleradvanced_117, 0),
                vae=get_value_at_index(vaeloader_118, 0),
            )

            ltxvimgtovideo_109 = ltxvimgtovideo.generate(
                width=768,
                height=512,
                length=300,
                batch_size=1,
                positive=get_value_at_index(cliptextencode_107, 0),
                negative=get_value_at_index(cliptextencode_108, 0),
                vae=get_value_at_index(checkpointloadersimple_106, 2),
                image=get_value_at_index(vaedecode_8, 0),
		strength=1.0,
            )

            ltxvscheduler_111 = ltxvscheduler.get_sigmas(
                steps=20,
                max_shift=2.0500000000000003,
                base_shift=0.9500000000000002,
                stretch=True,
                terminal=0.10000000000000002,
                latent=get_value_at_index(ltxvimgtovideo_109, 2),
            )

            ltxvconditioning_112 = ltxvconditioning.append(
                frame_rate=25.000000000000004,
                positive=get_value_at_index(ltxvimgtovideo_109, 0),
                negative=get_value_at_index(ltxvimgtovideo_109, 1),
            )

            samplercustom_113 = samplercustom.sample(
                add_noise=True,
                noise_seed=random.randint(1, 2**64),
                cfg=8,
                model=get_value_at_index(checkpointloadersimple_106, 0),
                positive=get_value_at_index(ltxvconditioning_112, 0),
                negative=get_value_at_index(ltxvconditioning_112, 1),
                sampler=get_value_at_index(ksamplerselect_110, 0),
                sigmas=get_value_at_index(ltxvscheduler_111, 0),
                latent_image=get_value_at_index(ltxvimgtovideo_109, 2),
            )

            vaedecode_114 = vaedecode.decode(
                samples=get_value_at_index(samplercustom_113, 0),
                vae=get_value_at_index(checkpointloadersimple_106, 2),
            )

            saveanimatedwebp_115 = saveanimatedwebp.save_images(
                filename_prefix="ComfyUI_vid",
                fps=60.000000000000014,
                lossless=True,
                quality=80,
                method="default",
                images=get_value_at_index(vaedecode_114, 0),
            )

            saveimage_124 = saveimage.save_images(
                filename_prefix="ComfyUI_mask", images=get_value_at_index(vaedecode_8, 0)
            )
