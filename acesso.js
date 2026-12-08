
document.getElementById("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    if (email.trim() !== "" && senha.trim() !== "") {

        window.location.href = "painel.html";

    }

});
