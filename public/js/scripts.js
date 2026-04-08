//Event Listeners
let authorLinks = document.querySelectorAll("a");
for (authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();

    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    let a = data[0];

    let authorInfo = document.querySelector("#authorInfo");

    authorInfo.innerHTML = `
        <h2>${a.firstName} ${a.lastName}</h2>
        <img src="${a.portrait}" width="200"><br><br>

        <strong>Born:</strong> ${a.dob}<br>
        <strong>Died:</strong> ${a.dod || "—"}<br>
        <strong>Profession:</strong> ${a.profession}<br>
        <strong>Country:</strong> ${a.country}<br><br>
    `;
}
