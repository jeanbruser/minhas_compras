const input = document.getElementById('input');
const inputPreco = document.getElementById('input-preco');
const msg = document.getElementById('msg');
const btn = document.getElementById('btn-add');
const totalExibido = document.getElementById('valor-total');

window.onload = () => {
    const salvas = JSON.parse(localStorage.getItem('minhasCompras')) || [];
    salvas.forEach(t => criarElementoTarefa(t.texto, t.preco, t.concluida, t.quantidade));
    atualizarTudo();
};

function atualizarTudo() {
    const todos = document.querySelectorAll('li:not(.item-out)');
    const pendentes = document.querySelectorAll('li:not(.done):not(.item-out)');
    const concluidas = document.querySelectorAll('li.done:not(.item-out)');

    document.getElementById('total-count').textContent = todos.length;
    document.getElementById('pendentes-count').textContent = pendentes.length;
    document.getElementById('concluidas-count').textContent = concluidas.length;

    let soma = 0;
    todos.forEach(li => {
        const valSpan = li.querySelector('.item-val');
        if (valSpan) {
            const p = valSpan.textContent.replace('R$ ', '').replace(',', '.');
            soma += parseFloat(p) || 0;
        }
    });
    totalExibido.textContent = `R$ ${soma.toFixed(2).replace('.', ',')}`;
}

function salvarLocal() {
    const tarefas = [];
    document.querySelectorAll('li').forEach(li => {
        if (!li.classList.contains('item-out')) {
            const txtSpan = li.querySelector('.txt-item');
            const qtyBadge = li.querySelector('.qty-badge');
            if (txtSpan && qtyBadge) {
                tarefas.push({
                    texto: txtSpan.textContent,
                    preco: li.dataset.precoUnitario,
                    quantidade: parseInt(qtyBadge.textContent),
                    concluida: li.querySelector('input[type="checkbox"]').checked
                });
            }
        }
    });
    localStorage.setItem('minhasCompras', JSON.stringify(tarefas));
    atualizarTudo();
}

function criarElementoTarefa(valor, preco, concluida = false, quantidade = 1) {
    const li = document.createElement('li');
    li.classList.add('item-in');
    if (concluida) li.classList.add('done');

    const pUnitNum = parseFloat(preco.toString().replace(',', '.')) || 0;
    li.dataset.precoUnitario = pUnitNum.toFixed(2);

    const check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = concluida;
    check.onchange = () => { 
        li.classList.toggle('done', check.checked); 
        salvarLocal(); 
    };

    const text = document.createElement('span');
    text.className = 'txt-item';
    text.textContent = valor;

    const rightGroup = document.createElement('div');
    rightGroup.className = 'right-group';

    const qtyContainer = document.createElement('div');
    qtyContainer.className = 'qty-controls';
    const btnMinus = document.createElement('button');
    btnMinus.className = 'qty-btn btn-minus';
    btnMinus.textContent = '-';
    const qtyBadge = document.createElement('span');
    qtyBadge.className = 'qty-badge';
    qtyBadge.textContent = quantidade;
    const btnPlus = document.createElement('button');
    btnPlus.className = 'qty-btn btn-plus';
    btnPlus.textContent = '+';

    const valuesContainer = document.createElement('div');
    valuesContainer.className = 'values-container';
    const valTotalItem = document.createElement('span');
    valTotalItem.className = 'item-val';
    const unitLabel = document.createElement('span');
    unitLabel.className = 'unit-price-label';

    const atualizarPrecoTotalItem = () => {
        const q = parseInt(qtyBadge.textContent);
        const p = parseFloat(li.dataset.precoUnitario);
        valTotalItem.textContent = `R$ ${(p * q).toFixed(2).replace('.', ',')}`;
        unitLabel.textContent = `un: R$ ${p.toFixed(2).replace('.', ',')}`;
    };

    btnPlus.onclick = () => { qtyBadge.textContent = parseInt(qtyBadge.textContent) + 1; atualizarPrecoTotalItem(); salvarLocal(); };
    btnMinus.onclick = () => { if(parseInt(qtyBadge.textContent) > 1) { qtyBadge.textContent = parseInt(qtyBadge.textContent) - 1; atualizarPrecoTotalItem(); salvarLocal(); }};

    qtyContainer.append(btnMinus, qtyBadge, btnPlus);
    valuesContainer.append(valTotalItem, unitLabel);
    atualizarPrecoTotalItem();
    rightGroup.append(qtyContainer, valuesContainer);

    const actions = document.createElement('div');
    actions.className = 'li-actions';

    const edit = document.createElement('button');
    edit.textContent = '✏️';

    const finalizarEdicaoDupla = (container) => {
        if (!li.contains(container)) return;
        const novoTxt = container.querySelector('.edit-input-txt').value;
        const novoPreco = container.querySelector('.edit-input-val').value;

        if (novoTxt.trim() !== "") text.textContent = novoTxt;
        li.dataset.precoUnitario = (parseFloat(novoPreco) || 0).toFixed(2);
        
        atualizarPrecoTotalItem();
        li.replaceChild(text, container);
        li.insertBefore(rightGroup, actions);
        salvarLocal();
    };

    edit.onpointerdown = (e) => {
        e.preventDefault();
        const jaEditando = li.querySelector('.edit-container');
        if (jaEditando) {
            finalizarEdicaoDupla(jaEditando);
        } else {
            const editContainer = document.createElement('div');
            editContainer.className = 'edit-container';
            const editInputTxt = document.createElement('input');
            editInputTxt.type = 'text';
            editInputTxt.value = text.textContent;
            editInputTxt.className = 'edit-input-txt';
            const editInputPreco = document.createElement('input');
            editInputPreco.type = 'number';
            editInputPreco.step = '0.01';
            editInputPreco.value = li.dataset.precoUnitario;
            editInputPreco.className = 'edit-input-val';
            editContainer.append(editInputTxt, editInputPreco);
            li.replaceChild(editContainer, text);
            li.removeChild(rightGroup);
            editInputTxt.focus();
            const validarEFechar = () => {
                setTimeout(() => {
                    const focado = document.activeElement;
                    if (focado !== editInputTxt && focado !== editInputPreco) {
                        if (li.contains(editContainer)) finalizarEdicaoDupla(editContainer);
                    }
                }, 100);
            };
            editInputTxt.onblur = validarEFechar;
            editInputPreco.onblur = validarEFechar;
            editContainer.onkeydown = (ev) => { if (ev.key === 'Enter') finalizarEdicaoDupla(editContainer); };
        }
    };

    const remove = document.createElement('button');
    remove.textContent = '🗑️';
    remove.onclick = () => { 
        // ALERTA DE CONFIRMAÇÃO INDIVIDUAL
        if (confirm(`Deseja realmente excluir "${text.textContent}"?`)) {
            li.remove(); 
            salvarLocal(); 
        }
    };

    actions.append(edit, remove);
    li.append(check, text, rightGroup, actions);
    msg.appendChild(li);
    atualizarTudo();
}

function add() {
    const item = input.value.trim();
    const preco = inputPreco.value || "0";
    if (!item) return;

    criarElementoTarefa(item, preco);
    salvarLocal();

    input.value = ''; 
    inputPreco.value = '';

    input.blur();
    inputPreco.blur();

    if (window.innerWidth > 480) {
        input.focus();
    }

    filtrar('todas', document.querySelector('.filter-btn'));
}

btn.onclick = add;
input.addEventListener('keydown', (e) => e.key === 'Enter' && add());
inputPreco.addEventListener('keydown', (e) => e.key === 'Enter' && add());

function filtrar(tipo, el) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    msg.className = tipo === 'todas' ? '' : `filter-${tipo}`;
}

function desmarcarTodas() {
    const itensMarcados = document.querySelectorAll('li.done');
    if (itensMarcados.length > 0 && confirm("Deseja tirar todos os itens do carrinho?")) {
        itensMarcados.forEach(li => {
            const checkbox = li.querySelector('input[type="checkbox"]');
            if (checkbox) { checkbox.checked = false; li.classList.remove('done'); }
        });
        salvarLocal();
    }
}

function limparTodas() {
    if (document.querySelectorAll('li').length > 0 && confirm("Tem certeza que quer apagar toda a lista?")) {
        msg.innerHTML = ''; 
        salvarLocal();
    }
}
