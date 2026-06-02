import cv2
import mediapipe as mp
import numpy as np
import pyautogui
import pyttsx3
from flask import Flask, jsonify
import threading
import time

# ---------------- SETTINGS ----------------
SMOOTHING = 3
LEFT_EYE = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
NUM_CARDS = 9
DWELL_TIME = 1.5

BLINK_THRESHOLD = 0.23
BLINK_FRAMES = 3

# ---------------- TEXT TO SPEECH ----------------
def speak(text):
    def run():
        engine = pyttsx3.init()
        engine.say(text)
        engine.runAndWait()
        engine.stop()
    threading.Thread(target=run).start()

# ---------------- INIT ----------------
cap = cv2.VideoCapture(0)

mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(max_num_faces=1, refine_landmarks=True)

prev_x, prev_y = 0, 0
prev_card = -1
look_start_time = None
current_card = 0
paused = False

blink_counter = 0
blink_detected = False

screen_w, screen_h = pyautogui.size()

# ---------------- FLASK SERVER ----------------
app = Flask(__name__)

@app.route('/card')
def get_card():
    global current_card, paused
    data = {"card": current_card, "select": False, "paused": paused}
    return jsonify(data)

def run_server():
    app.run(debug=False, port=5000, use_reloader=False)

threading.Thread(target=run_server, daemon=True).start()

# ---------------- FUNCTIONS ----------------

def eye_center(landmarks, w, h):
    left_eye = np.array([(int(landmarks[i].x*w), int(landmarks[i].y*h)) for i in LEFT_EYE])
    right_eye = np.array([(int(landmarks[i].x*w), int(landmarks[i].y*h)) for i in RIGHT_EYE])

    x = int((left_eye[0][0] + right_eye[3][0]) / 2)
    y = int((left_eye[0][1] + right_eye[3][1]) / 2)

    return x, y


def map_to_card(x, y, w, h):
    col = int(x / (w / 3))
    row = int(y / (h / 3))
    index = row * 3 + col

    return min(max(index, 0), NUM_CARDS - 1)


def eye_aspect_ratio(eye):

    A = np.linalg.norm(eye[1] - eye[5])
    B = np.linalg.norm(eye[2] - eye[4])
    C = np.linalg.norm(eye[0] - eye[3])

    return (A + B) / (2.0 * C)


# ---------------- MAIN LOOP ----------------
while True:

    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)

    h, w, _ = frame.shape

    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    results = face_mesh.process(rgb)

    if results.multi_face_landmarks and not paused:

        landmarks = results.multi_face_landmarks[0].landmark

        # -------- Eye center --------
        x, y = eye_center(landmarks, w, h)

        # -------- Cursor movement --------
        mouse_x = np.interp(x, [0, w], [0, screen_w])
        mouse_y = np.interp(y, [0, h], [0, screen_h])

        mouse_x = prev_x + (mouse_x - prev_x) / SMOOTHING
        mouse_y = prev_y + (mouse_y - prev_y) / SMOOTHING

        prev_x, prev_y = mouse_x, mouse_y

        pyautogui.moveTo(mouse_x, mouse_y)

        # -------- Scroll control --------
        if y < h * 0.15:
            pyautogui.scroll(50)

        elif y > h * 0.85:
            pyautogui.scroll(-50)

        # -------- Horizontal scroll --------
        if x < w * 0.05:
            pyautogui.hscroll(-30)

        elif x > w * 0.95:
            pyautogui.hscroll(30)

        # -------- Blink detection --------
        left_eye_pts = np.array([(int(landmarks[i].x*w), int(landmarks[i].y*h)) for i in LEFT_EYE])
        right_eye_pts = np.array([(int(landmarks[i].x*w), int(landmarks[i].y*h)) for i in RIGHT_EYE])

        ear = (eye_aspect_ratio(left_eye_pts) + eye_aspect_ratio(right_eye_pts)) / 2

        if ear < BLINK_THRESHOLD:
            blink_counter += 1

        else:

            if blink_counter >= BLINK_FRAMES:
                blink_detected = True

                # RIGHT CLICK
                pyautogui.rightClick()

                time.sleep(0.5)

            blink_counter = 0

        # -------- Card selection (3x3 grid) --------
        current_card_candidate = map_to_card(x, y, w, h)

        if current_card_candidate == prev_card:

            if look_start_time is None:
                look_start_time = time.time()

            elif time.time() - look_start_time >= DWELL_TIME:

                current_card = current_card_candidate

                # LEFT CLICK
                pyautogui.click()

                time.sleep(0.5)

                look_start_time = None

        else:

            prev_card = current_card_candidate
            look_start_time = time.time()

    # -------- Exit --------
    if cv2.waitKey(1) & 0xFF == 27:
        break


cap.release()
cv2.destroyAllWindows()