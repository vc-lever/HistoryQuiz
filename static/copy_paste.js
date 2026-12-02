let questions = null
let password = null

function render2()
{
    const display = document.getElementById("questions")
    display.replaceChildren()
    const question_list = document.createElement("ol")  
    Object.entries(questions).forEach(([key, question]) => {

        const question_element = document.createElement("li")
        
        const question_text = document.createElement("p")
        question_text.textContent = `${question.question}`
        question_element.appendChild(question_text)

        const answer_list = document.createElement("ol")
        answer_list.style = 'list-style-type: lower-alpha;'
        question.answers.forEach((answer) => {
            if (answer) {
                const answer_element = document.createElement("li")
                answer_element.textContent = answer
                answer_list.appendChild(answer_element)
            }
            
        })
        question_element.appendChild(answer_list)
        
        question_list.appendChild(question_element)

 

    });
    display.appendChild(question_list)
}
document.addEventListener("DOMContentLoaded", loadQuestions)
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
        if (result.status == 401) {
            alert('Invalid password, reload the page')
            return false
        }
        const message = result.error || result.message
        statusMessage.textContent = `Status ${response.status}${message ? `: ${message}` : ""}`
        questions = result.questions
        render2();
    } catch (error) {
        statusMessage.textContent = `Request failed: ${error.message}`
    }

}