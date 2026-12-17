(() => {
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS.map(p => ({...p})) : [];
  const originalNames = {};
  products.forEach(p => { originalNames[String(p.id)] = p.name; });
  const groups = [
    {id:"natal",title:"Cestas e sacolas de Natal",subtitle:"Produtos natalinos cadastrados."},
    {id:"cafe",title:"Cestas de café da manhã",subtitle:"Opções para começar o dia."},
    {id:"presentes",title:"Outras cestas e presentes",subtitle:"Presentes para outras ocasiões."}
  ];
  const authPanel=document.querySelector("#auth-panel");
  const setupNeeded=document.querySelector("#setup-needed");
  const loginForm=document.querySelector("#login-form");
  const loginFeedback=document.querySelector("#login-feedback");
  const connectionStatus=document.querySelector("#connection-status");
  const adminApp=document.querySelector("#admin-app");
  const list=document.querySelector("#catalog-list");
  const search=document.querySelector("#search");
  const category=document.querySelector("#category");
  const state=document.querySelector("#save-state");
  const feedback=document.querySelector("#feedback");
  let csrf="";
  let savedNames={};
  let dirty=false;
  const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function applyNames(names) {
    products.forEach(p => {
      const key=String(p.id);
      p.name=(names && typeof names[key]==="string" && names[key].trim()) ? names[key] : originalNames[key];
    });
  }
  async function getBootstrap() {
    const response=await fetch("api.php?action=bootstrap",{credentials:"same-origin",cache:"no-store"});
    const data=await response.json();
    if(!response.ok || !data.ok) throw new Error(data.error||"Falha ao conectar ao backend.");
    csrf=data.csrf||"";
    return data;
  }
  async function post(data) {
    const response=await fetch("api.php",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json","X-CSRF-Token":csrf},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok || !result.ok) throw new Error(result.error||"Não foi possível concluir a operação.");
    return result;
  }
  function showLogin() {
    authPanel.hidden=false; setupNeeded.hidden=true; loginForm.hidden=false; adminApp.hidden=true;
    connectionStatus.textContent="Faça login para acessar a edição do catálogo.";
  }
  function showAdmin(names) {
    authPanel.hidden=true; adminApp.hidden=false;
    savedNames={...(names||{})}; applyNames(savedNames); dirty=false;
    state.textContent="Catálogo sincronizado com o servidor";
    render();
  }
  async function bootstrap() {
    try {
      const data=await getBootstrap();
      if(!data.configured) {
        authPanel.hidden=false; setupNeeded.hidden=false; loginForm.hidden=true; adminApp.hidden=true;
        connectionStatus.textContent="O PHP respondeu. Falta criar a configuração privada da senha no servidor.";
      } else if(data.authenticated) {
        showAdmin(data.names||{});
      } else showLogin();
    } catch(error) {
      authPanel.hidden=false; setupNeeded.hidden=false; loginForm.hidden=true; adminApp.hidden=true;
      setupNeeded.querySelector("p").textContent="Não foi possível iniciar o backend: "+error.message+" Verifique se api.php está em uma hospedagem com PHP.";
      connectionStatus.textContent="Backend indisponível.";
    }
  }
  function render() {
    const q=search.value.trim().toLocaleLowerCase("pt-BR"),cat=category.value;
    const filtered=products.filter(p=>(cat==="all"||p.category===cat)&&[p.name,p.price,p.description].join(" ").toLocaleLowerCase("pt-BR").includes(q));
    document.querySelector("#total-count").textContent=products.length+" produtos";
    list.innerHTML=groups.map(g=>{
      const items=filtered.filter(p=>(p.category||"presentes")===g.id);
      if(!items.length)return "";
      return '<section class="group"><h2>'+g.title+'</h2><p>'+g.subtitle+'</p>'+items.map(p=>'<article class="product-row"><div>'+(p.image?'<img class="thumb" src="../'+esc(p.image)+'" alt="">':'<div class="thumb placeholder">Foto não cadastrada</div>')+'</div><div class="product-meta"><strong>'+esc(p.price||"Preço sob consulta")+'</strong><p>'+esc(p.description||"Sem descrição cadastrada.")+'</p></div><div class="product-edit"><label for="name-'+esc(p.id)+'">Nome do produto</label><input id="name-'+esc(p.id)+'" data-id="'+esc(p.id)+'" value="'+esc(p.name)+'" maxlength="90"></div></article>').join("")+'</section>';
    }).join("")||'<div class="empty">Nenhum produto encontrado.</div>';
    state.textContent=dirty?"Existem alterações não salvas":"Catálogo sincronizado com o servidor";
  }
  list.addEventListener("input",e=>{
    const input=e.target.closest("[data-id]"); if(!input)return;
    const p=products.find(x=>String(x.id)===input.dataset.id); if(p)p.name=input.value;
    dirty=true; state.textContent="Existem alterações não salvas";
  });
  search.addEventListener("input",render);
  category.addEventListener("change",render);
  loginForm.addEventListener("submit",async e=>{
    e.preventDefault(); loginFeedback.textContent="Validando...";
    try {
      const result=await post({action:"login",password:document.querySelector("#admin-password").value});
      csrf=result.csrf||csrf;
      document.querySelector("#admin-password").value="";
      await bootstrap();
    } catch(error) { loginFeedback.textContent=error.message; }
  });
  document.querySelector("#save").addEventListener("click",async()=>{
    const names={}; products.forEach(p=>{names[String(p.id)]=p.name;});
    feedback.textContent="Salvando no servidor...";
    try {
      const result=await post({action:"save",names});
      savedNames={...(result.names||names)}; dirty=false;
      state.textContent="Salvo no servidor";
      feedback.textContent="Catálogo atualizado. A vitrine pública já pode carregar os novos nomes.";
    } catch(error) { feedback.textContent=error.message; }
  });
  document.querySelector("#reset").addEventListener("click",()=>{
    if(!dirty)return;
    applyNames(savedNames); dirty=false; render();
    feedback.textContent="Alterações não salvas descartadas.";
  });
  document.querySelector("#export").addEventListener("click",()=>{
    const lines=["/* Cópia exportada do catálogo Mannas Cestas. */","window.MANNA_PRODUCTS = "+JSON.stringify(products,null,2)+";"];
    const blob=new Blob([lines.join("\n")],{type:"text/javascript;charset=utf-8"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url; a.download="products.js"; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    feedback.textContent="Cópia de segurança gerada. O salvamento principal é feito pelo botão Salvar no servidor.";
  });
  document.querySelector("#logout").addEventListener("click",async()=>{
    try { await post({action:"logout"}); location.reload(); }
    catch(error) { feedback.textContent=error.message; }
  });
  bootstrap();
})();