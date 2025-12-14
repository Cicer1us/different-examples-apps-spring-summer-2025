from PIL import Image
import glob
import os

import cv2
import numpy as np

from ultralytics import YOLO


def video_gen(img):
    list_of_files = glob.glob('ComfyUI/output/*.webp') # * means all if need specific format then *.csv
    latest_file = max(list_of_files, key=os.path.getctime)


    im = Image.open(latest_file)
    width, height = im.width, im.height
    im.info.pop('background', None)
    im.save("1.gif", 'gif', save_all=True)
    del im

    init_img = cv2.imread(img)
    init_img = cv2.resize(init_img, (width, height))
    cv2.imwrite(img, init_img)

    m = YOLO("yolobest.pt")
    res = m.predict(img)

    # window model

    outline = []
    windows = []
    # Iterate detection results
    for r in res:
        img = np.copy(r.orig_img)

        # Iterate each object contour
        for ci, c in enumerate(r):
            label = c.names[c.boxes.cls.tolist().pop()]

            if label == 'facade':
                contour = c.masks.xy.pop().astype(np.int32).reshape(-1, 1, 2)
                outline.append(contour)
            if label == 'window':
                contour = c.masks.xy.pop().astype(np.int32).reshape(-1, 1, 2)
                windows.append(contour)

    b_mask = np.zeros(img.shape[:2], np.uint8)
            # Create contour mask
    _ = cv2.drawContours(b_mask, outline, -1, (255, 255, 255), cv2.FILLED)

    outlines, hierarchy = cv2.findContours(b_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    cv2.drawContours(b_mask, outlines, -1, (255, 255, 255), cv2.FILLED)

    mask3ch = cv2.cvtColor(b_mask, cv2.COLOR_GRAY2BGR)

    w_mask = np.zeros(img.shape[:2], np.uint8)
    _ = cv2.drawContours(w_mask, windows, -1, (255, 255, 255), cv2.FILLED)
    w_outlines, hierarchy = cv2.findContours(w_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)

    isolated = cv2.bitwise_and(mask3ch, init_img)
    _ = cv2.drawContours(isolated, w_outlines, -1, (0, 0, 0), cv2.FILLED)
    _ = cv2.drawContours(isolated, outlines, -1, (0, 0, 0), 9)
    cv2.imwrite("init_mask.jpg", isolated)


    cap = cv2.VideoCapture("1.gif")

    frames = []
    i = 0
    while (cap.isOpened()):
        # Capture frame-by-frame
        ret, frame = cap.read()
        if ret == True:
            isolated = cv2.bitwise_and(mask3ch, frame)
            _ = cv2.drawContours(isolated, w_outlines, -1, (0, 0, 0), cv2.FILLED)
            _ = cv2.drawContours(isolated, outlines, -1, (0, 0, 0), 9)

            frames.append(isolated)
            i += 1
            print("Applying overlay:"+str(i)+" from "+str(int(cap.get(cv2.CAP_PROP_FRAME_COUNT))))


        # Break the loop
        else:
            break

    # When everything done, release the video capture object
    cap.release()

    height, width, layers = frames[0].shape

    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    video = cv2.VideoWriter('video.mp4', fourcc, 60, (width, height))

    for j in range(len(frames)):
        video.write(frames[j])
    video.release()
    vid_name = "video.mp4"
    return vid_name
