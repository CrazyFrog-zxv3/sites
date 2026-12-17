(() => {
  const products = Array.isArray(window.MANNA_PRODUCTS) ? window.MANNA_PRODUCTS.map(p => ({...p})) : [];
  const storageKey = "mannas_catalog_name_overrides_v1";
  const groups = [
    {id:"natal",title:"Cestas e sacolas de Natal",subtitle:"Produtos natalinos cadastrados."},
    {id:"cafe",title:"Cestas de café da manhã",subtitle:"Opções para começar o dia."},
    {id:"presentes",title:"Outras cestas e presentes",subtitle:"Presentes para outras ocasiões."}
  ];
  const list=document.querySelector("#catalog-list"),search=document.querySelector("#search"),category=document.querySelector("#category"),state=document.querySelector("#save-state"),feedback=document.querySelector("#feedback");
  let saved={}; let dirty=false;
  try{saved=JSON.parse(localStorage.getItem(storageKey)||"{}")||{};}catch{saved={};}
  products.forEach(p=>{if(saved[p.id])p.name=saved[p.id];});
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const groupName=id=>groups.find(g=>g.id===id)?.title||"Outras cestas e presentes";
  function render(){
    const q=search.value.trim().toLocaleLowerCase("pt-BR"),cat=category.value;
    const filtered=products.filter(p=>(cat==="all"||p.category===cat)&&[p.name,p.price,p.description].join(" ").toLocaleLowerCase("pt-BR").includes(q));
    document.querySelector("#total-count").textContent=products.length+" produtos";
    list.innerHTML=groups.map(g=>{
      const items=filtered.filter(p=>(p.category||"presentes")===g.id);
      if(!items.length)return "";
      return '<section class="group"><h2>'+g.title+'</h2><p>'+g.subtitle+'</p>'+items.map(p=>'<article class="product-row"><div>'+(p.image?'<img class="thumb" src="../'+esc(p.image)+'" alt="">':'<div class="thumb placeholder">Foto não cadastrada</div>')+'</div><div class="product-meta"><strong>'+esc(p.price||"Preço sob consulta")+'</strong><p>'+esc(p.description||"Sem descrição cadastrada.")+'</p></div><div class="product-edit"><label for="name-'+esc(p.id)+'">Nome do produto</label><input id="name-'+esc(p.id)+'" data-id="'+esc(p.id)+'" value="'+esc(p.name)+'" maxlength="90"></div></article>').join("")+'</section>';
    }).join("")||'<div class="empty">Nenhum produto encontrado.</div>';
    state.textContent=dirty?"Existem alterações não salvas":"Nenhuma alteração pendente";
  }
  list.addEventListener("input",e=>{
    const input=e.target.closest("[data-id]");if(!input)return;
    const p=products.find(x=>String(x.id)===input.dataset.id);if(p)p.name=input.value;
    dirty=true;state.textContent="Existem alterações não salvas";
  });
  search.addEventListener("input",render);category.addEventListener("change",render);
  document.querySelector("#save").addEventListener("click",()=>{
    const overrides={};products.forEach(p=>{overrides[p.id]=p.name;});
    try{localStorage.setItem(storageKey,JSON.stringify(overrides));dirty=false;state.textContent="Nomes salvos neste aparelho";feedback.textContent="Salvo neste navegador. Para refletir para os clientes, exporte o arquivo e atualize o site.";}catch{feedback.textContent="O navegador bloqueou o armazenamento local. Use a exportação do arquivo.";}
  });
  document.querySelector("#reset").addEventListener("click",()=>{
    if(!confirm("Descartar os nomes salvos localmente e voltar aos nomes do arquivo original?"))return;
    localStorage.removeItem(storageKey);location.reload();
  });
  document.querySelector("#export").addEventListener("click",()=>{
    const lines=["/* Catálogo Mannas Cestas atualizado pelo painel de edição. Revise antes de publicar. */","window.MANNA_PRODUCTS = "+JSON.stringify(products,null,2)+";"];
    const blob=new Blob([lines.join("\n")],{type:"text/javascript;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="products.js";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    feedback.textContent="Arquivo products.js gerado. Substitua o arquivo no projeto e publique para atualizar a vitrine de todos.";
  });
  render();
})();