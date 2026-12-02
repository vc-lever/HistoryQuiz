async function onSubmitButton()
{
    const form = document.getElementById("submit_form")
    if (!form.reportValidity()) {
        return
    }

    const formJSON = Object.fromEntries(new FormData(form).entries())
    console.log(formJSON)
    const statusMessage = document.getElementById("submit_status")
    const payload = {
        'action': 'add',
        'questions': formJSON,
    }

    try {
        const response = await fetch("/api/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        })
        const result = await response.json()
        const message = result.error || result.message
        console.log(`Status ${response.status}${message ? `: ${message}` : ""}`)
        
        if (response.status === 200) {
            const dialog = document.createElement("dialog")
            dialog.appendChild(document.createTextNode("Questions submitted "))
            const okButton = document.createElement("button")
            okButton.type = "button"
            okButton.textContent = "OK"
            okButton.addEventListener("click", () => {
                dialog.close()
                dialog.remove()
            })
            dialog.appendChild(okButton)
            document.body.appendChild(dialog)
            dialog.showModal()
        }
        
    } catch (error) {
        statusMessage.textContent = `Request failed: ${error.message}`
    }
}


function onLoadDocument()
{
    document.getElementById("submit_button").addEventListener("click", onSubmitButton)
}

document.addEventListener("DOMContentLoaded", onLoadDocument)