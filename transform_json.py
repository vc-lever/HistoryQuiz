import json
from datetime import datetime
import uuid

def transform(input_json: dict) -> dict:
    timestamp = datetime.now().isoformat(timespec='minutes',sep=':')
    submission_id = str(uuid.uuid4())

    questions = {}
    for q in range(1, 6):
        question_key = f'question_{q}'
        question_text = input_json[question_key]
        answers = []
        correct_answer_key = f'correct_answer{q}'
        correct_answer = int(input_json[correct_answer_key]) 
        question_id = str(uuid.uuid4())
        for a in range(1, 5):
            answer_key = f'question_{q}_answer_{a}'
            answer_text = input_json[answer_key].strip()
            answers.append(answer_text)

        question = {
            'student_name': input_json['student_name'],
            'student_block': input_json['student_block'],
            'student_chapters': input_json['student_chapters'],
            'timestamp': timestamp,
            # assemble question in the output format
            'question': question_text,
            'uuid': submission_id,
            'question_id': question_id,
            'answers': answers,
            'correct_answer': correct_answer
        }
        questions[question_id] = question
    return questions

def validate(questions: dict):
    question_id: str
    question: dict
    for i, (question_id, question) in enumerate(questions.items()):
        if question_id != question['question_id']:
            return f'Error in question: {i}: id mismatch'
        if (error := validate_question(question)):
            return f'Error in question {i + 1}: ' + error
    return None
            

def validate_question(question: dict):
    answers = question['answers']
    correct_answer = question['correct_answer'] - 1
    if not answers[correct_answer]:
        return 'correct answer cant be empty'
    
        


def transform2(input_json):
    result = {}
    for question in input_json:
        question_id = str(uuid.uuid4())
        question['question_id'] = question_id
        result[question_id] = question
    return result



if __name__ == '__main__':
    if False:
        with open(r'data\test_submission.json') as f:
            input_json = json.load(f)
            output_json = transform(input_json)
            with open(r'data\transformed_submission.json', 'w') as f:
                json.dump(output_json, f, indent=4)
    else:
        with open(r'data\old_transformed_submission.json') as f:
            input_json = json.load(f)
            output_json = transform2(input_json)
            with open(r'data\transformed_submission.json', 'w') as f:
                json.dump(output_json, f, indent=4)
