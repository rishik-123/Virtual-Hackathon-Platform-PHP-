function showPage(pageId) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    event.target.classList.add('active');
}

function saveProject(event) {
    event.preventDefault();
    const projectData = {
        name: document.getElementById('projectName').value,
        team: document.getElementById('teamName').value,
        description: document.getElementById('description').value,
        techStack: document.getElementById('techStack').value,
        github: document.getElementById('githubLink').value
    };
    const projectDisplay = document.getElementById('projectDisplay');
    projectDisplay.innerHTML = `<h4>${projectData.name}</h4>
    <p><strong>Team:</strong> ${projectData.team}</p>
    <p><strong>Description:</strong> ${projectData.description}</p>
    <p><strong>Tech Stack:</strong> ${projectData.techStack}</p>
    <p><strong>Repository:</strong> <a href="${projectData.github}" target="_blank">${projectData.github}</a></p>`;
    document.getElementById('savedProject').style.display = 'block';
    alert('Project saved successfully!');
}
