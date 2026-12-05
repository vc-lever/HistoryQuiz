let questions = null
let password = null

function renderQuestions()
{
    const display = document.getElementById("displayed_questions")
    display.replaceChildren()
    Object.entries(questions).forEach(([key, question]) => {

        const row = document.createElement("div")
        row.style.display = "flex"
        row.style.alignItems = "center"
        row.style.gap = "0.5rem"

        const radio_button = document.createElement("input")
        radio_button.setAttribute("id", key)
        radio_button.setAttribute("name", "question_id")
        radio_button.setAttribute("value", key)
        radio_button.setAttribute("type", "radio")
        radio_button.className = "radio_button"
        radio_button.addEventListener("change", onSelectQuestion)
        
        row.appendChild(radio_button)

        const label = document.createElement("label")
        label.setAttribute("for", key)
        label.textContent = `${question.question}`
        row.appendChild(label)

        display.appendChild(row)
    });
}

function onSelectQuestion()
{  
    const question_id = getSelectedQuestionId()
    const question = questions[question_id]
    const question_details = document.getElementById("question_details")
    question_details.replaceChildren()
    
    const author = document.createElement("p")
    author.textContent = "Author: " + question.student_name
    question_details.appendChild(author)
    
    const chapters = document.createElement("p")
    chapters.textContent = "Chapters: " + question.student_chapters
    question_details.appendChild(chapters)

    const block = document.createElement("p")
    block.textContent = "Block: " + question.student_block
    question_details.appendChild(block)

    const timestamp = document.createElement("p")
    timestamp.textContent = "Time submitted: " + question.timestamp
    question_details.appendChild(timestamp)

    const question_text_label = document.createElement("label")
    question_text_label.setAttribute("for", "question")
    question_text_label.textContent = "Question: "
    question_details.appendChild(question_text_label)

    const question_text=document.createElement("input")
    question_text.setAttribute("id", "question")
    question_text.setAttribute("name", "question")
    question_text.value = question.question
    question_details.appendChild(question_text)

    const letters = "abcd"    
    for(i=1; i<=4; i+=1)
    {
        const row = document.createElement("div")
        row.style.display = "flex"
        row.style.alignItems = "center"
        row.style.gap = "0.5rem"

        const radio_button = document.createElement("input")
        radio_button.setAttribute("id", `answer_${i}_radio`)
        radio_button.setAttribute("name", "correct_answer")
        radio_button.setAttribute("value", i)
        radio_button.setAttribute("type", "radio")
        radio_button.className = "radio_button"
        row.appendChild(radio_button)

        const label = document.createElement("label")
        label.setAttribute("for", `answer_${i}_radio`)
        label.textContent = `${letters[i - 1]}. `
        row.appendChild(label)

        const answer_text=document.createElement("input")
        answer_text.setAttribute("id", `answer_${i}`)
        answer_text.setAttribute("name", `answer_${i}`)
        answer_text.value = question.answers[i - 1]
        row.appendChild(answer_text)

        question_details.appendChild(row)
    }
    const correct_answer = question["correct_answer"]
    const correct_answer_radio = document.getElementById(`answer_${correct_answer}_radio`)
    correct_answer_radio.setAttribute("checked", "1")
}

async function loadQuestions()
{
    if (!password) {
        password = window.prompt("Enter the teacher password:") || ""
        if (!password) {
            return
        }
    }

    const statusMessage = document.getElementById("request_status")
    try {
        const response = await fetch("/api/get_questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({"password": password})
        })
        

        const result = await response.json()
        if (!check_result(result)) {
            return
        }
        const message = result.error || result.message
        statusMessage.textContent = `Status ${response.status}${message ? `: ${message}` : ""}`
        questions = result.questions
        renderQuestions();
    } catch (error) {
        statusMessage.textContent = `Request failed: ${error.message}`
    }   
}

function getSelectedQuestionId()
{
    const selectedQuestion = document.querySelector('input[name="question_id"]:checked')
    const question_id = selectedQuestion ? selectedQuestion.value : null
    return question_id
}

async function onSaveButton()
{
    const question_details = document.getElementById("question_details")
    const formJSON = Object.fromEntries(new FormData(question_details).entries())

    const question_id = getSelectedQuestionId()
    const question = questions[question_id]
    
    for (const key of ["question", "correct_answer"])
    {
        question[key] = formJSON[key]
    }
    const answers = Array.from({ length: 4 }, (_, i) => formJSON[`answer_${i + 1}`])
    question.answers = answers
    questions[question_id] = question
    const statusMessage = document.getElementById("submit_status")
    const payload = {
        'action': 'update',
        'question': question,
        'password': password,
    }

    try {
        const response = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
        const result = await response.json()
        check_result(result)
        const message = result.error || result.message
        statusMessage.textContent = `Status ${response.status}${message ? `: ${message}` : ""}`
    } catch (error) {
        statusMessage.textContent = `Request failed: ${error.message}`
    }   
}

function check_result(result) {
    if (result.status == 401) {
        alert('Invalid password, reload the page')
        return false
    }
    return true
}

async function onDeleteButton()
{
    const question_id = getSelectedQuestionId()
    if (question_id !== null)
    {
        delete questions[question_id]
        renderQuestions()
        document.getElementById("question_details").replaceChildren()
    }
    const statusMessage = document.getElementById("submit_status")
    const payload = {
        'action': 'delete',
        'question_id': question_id,
        'password': password,
    }

    try {
        const response = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
        const result = await response.json()
        check_result(result)
        
        const message = result.error || result.message
        statusMessage.textContent = `Status ${response.status}${message ? `: ${message}` : ""}`
    } catch (error) {
        statusMessage.textContent = `Request failed: ${error.message}`
    }
}
function onLoadDocument()
{
    document.getElementById("save_button").addEventListener("click", onSaveButton)
    document.getElementById("delete_button").addEventListener("click", onDeleteButton)
    loadQuestions()
}

document.addEventListener("DOMContentLoaded", onLoadDocument)
