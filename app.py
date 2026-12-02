import flask
import logging
import sys
import json
from threading import Lock
import os
from transform_json import transform, validate, validate_question
from dotenv import load_dotenv
DATA_FILE = "data/questions.json"

logging.basicConfig(level=logging.INFO, stream=sys.stdout)

load_dotenv()
password = os.environ['PASSWORD']

application = flask.Flask(__name__)
lock = Lock()

os.makedirs('data', exist_ok=True)

@application.route('/copypaste')
def copy_paste():
    return flask.render_template('copy_paste.html')

@application.route('/')
def home():
    return flask.render_template('submit.html')

@application.route('/about')
def about():
     return "History quiz"

@application.route('/teacher')
def teacher():
     return flask.render_template('teacher.html')

@application.route('/api/submit', methods=['POST'])
def on_submit():
    payload = flask.request.get_json(silent=True)
    action = payload.get('action')

    if action not in ('add', 'delete', 'update'):
        return flask.jsonify(status=400, error=f'Wrong action: {action}.'), 400

    with lock:
        try:
            with open(DATA_FILE) as f:
                questions = json.load(f)
        except:
                questions = {}

        if action == 'add':
            new_questions = payload.get('questions')
            if not isinstance(new_questions, dict):
                return flask.jsonify(status=400, error='Request body must be a JSON object.'), 400

            logging.info('Received quiz submission')
            logging.info(new_questions)
            transformed_form = transform(new_questions)
            if (error := validate(transformed_form)):
                return flask.jsonify(status=400, error=error), 400

            questions.update(transformed_form)
        elif action == 'delete':
            deleted_question = payload.get('question_id')
            questions.pop(deleted_question)
        elif action == 'update':
           updated_question = payload.get('question')
           if (error := validate_question(updated_question)):
                return flask.jsonify(status=400, error=error), 400
           questions[updated_question.get('question_id')] = updated_question
           
        else:
            return flask.jsonify(status=400, error=f'Wrong action: {action}.'), 400

    with open(DATA_FILE, "w") as f:
        json.dump(questions, f, indent=4)

    return flask.jsonify(status=200, error=None), 200

@application.route('/api/get_questions', methods=['POST'])
def on_get_questions():
    logging.info('Received get_questions')
    payload = flask.request.get_json(silent=True)
    if not payload or not (pwd := payload.get('password')) or (pwd != password):
        return flask.jsonify(status=401, error="Unauthorized")
    with lock:
        try:
            with open(DATA_FILE) as f:
                questions = json.load(f)
        except:
                return flask.jsonify(status=400, error="Failed to load questions file")

    return flask.jsonify(status=200, error=None, questions=questions), 200



if __name__ == '__main__':
    application.run(host='0.0.0.0', port=80, debug=True)
    