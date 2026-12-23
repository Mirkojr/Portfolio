

// Função auxiliar para carregar um componente HTML dentro de um container
async function carregarComponente(idContainer, caminhoArquivo) {
    try {
        const resposta = await fetch(caminhoArquivo);
        if (!resposta.ok) {
            throw new Error(`Erro ao carregar ${caminhoArquivo}: status ${resposta.status}`);
        }
        const html = await resposta.text();
        document.getElementById(idContainer).innerHTML = html;
    } catch (erro) {
        console.error('Erro no carregamento do componente:', erro);
    }
}

// Aplicar configs
function aplicarConfiguracoes(){
    document.querySelectorAll('.link-github').forEach(el => el.href = CONFIG.LINKS.GITHUB);
    document.querySelectorAll('.link-linkedin').forEach(el => el.href = CONFIG.LINKS.LINKEDIN);
    document.querySelectorAll('.link-email').forEach(el => el.href = CONFIG.LINKS.EMAIL);
    document.querySelectorAll('.link-curriculo').forEach(el => el.href = CONFIG.LINKS.CURRICULO);
    
    const btnSmashGithub = document.getElementById('smash-link-github');
    if(btnSmashGithub) btnSmashGithub.href = CONFIG.PROJETOS.SMASH.GITHUB;

    const btnAlocacaoGithub = document.getElementById('alocacao-link-github');
    const btnAlocacaoDemo = document.getElementById('alocacao-link-demo');
    if(btnAlocacaoGithub) btnAlocacaoGithub.href = CONFIG.PROJETOS.ALOCACAO.GITHUB;
    if(btnAlocacaoDemo) btnAlocacaoDemo.href = CONFIG.PROJETOS.ALOCACAO.DEMO;
};

// Carrega todos os componentes quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', async () => {
    await carregarComponente('navbar-container', 'components/navbar.html');
    await carregarComponente('hero-container', 'components/hero.html');
    await carregarComponente('sobre-container', 'components/sobre.html');
    await carregarComponente('experiencia-container', 'components/experiencia.html')
    await carregarComponente('tecnologias-container', 'components/tecnologias.html');
    await carregarComponente('projetos-container', 'components/projetos.html');
    await carregarComponente('contato-container', 'components/contato.html');
    await carregarComponente('footer-container', 'components/footer.html');

    // Só aplica as configs após o carregamento do DOM 
    aplicarConfiguracoes();
});