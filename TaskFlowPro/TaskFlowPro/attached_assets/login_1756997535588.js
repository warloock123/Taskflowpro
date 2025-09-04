document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const errorMessage = document.getElementById("errorMessage");

    // Credenciais de exemplo
    const users = {
        "clt": "clt123",
        "advogado": "adv123",
        "admin": "admin123" // Nova credencial de administrador
    };

    if (users[username] && users[username] === password) {
        // Login bem-sucedido
        localStorage.setItem("loggedInUser", username);
        window.location.href = "dashboard.html"; // Redireciona para o dashboard
    } else {
        // Login falhou
        errorMessage.textContent = "Usuário ou senha inválidos.";
        errorMessage.style.display = "block";
    }
});


