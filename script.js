// script.js
(function(){
  const display = document.getElementById('display');
  const buttons = document.querySelectorAll('.btn');

  let expression = '';

  function updateDisplay(){
    display.textContent = expression === '' ? '0' : expression;
  }

  function appendNumber(num){
    // block multiple decimals in the current number
    if(num === '.' || num === ','){
      // normalize to dot
      num = '.';
      // find last token after an operator
      const last = expression.split(/[-+*/]/).pop();
      if(last.includes('.')) return;
    }
    expression += num;
    trimLeadingZeros();
    updateDisplay();
  }

  function trimLeadingZeros(){
    // Replace sequences like 00x with 0x but keep 0. and 0
    expression = expression.replace(/(^|[-+*/])0+(?=\d)/g, '$1');
  }

  function appendOperator(op){
    if(expression === ''){
      // allow negative
      if(op === '-') { expression = '-'; updateDisplay(); }
      return;
    }
    // replace last operator if user types operator twice
    if(/[-+*/]$/.test(expression)){
      expression = expression.slice(0,-1) + op;
    } else {
      expression += op;
    }
    updateDisplay();
  }

  function clearAll(){ expression = ''; updateDisplay(); }
  function deleteLast(){ expression = expression.slice(0,-1); updateDisplay(); }

  function compute(){
    if(expression === '' || /[-+*/]$/.test(expression)) return;
    try{
      // safe-ish eval: replace the unicode symbols with normal ones
      const safeExp = expression.replace(/×/g,'*').replace(/÷/g,'/').replace(/,/g,'.');
      // block suspicious characters
      if(/[a-zA-Z]/.test(safeExp)) throw new Error('Invalid expression');
      const result = Function(`'use strict'; return (${safeExp})`)();
      expression = String(Number.isFinite(result) ? +(+result).toPrecision(12) : result);
      updateDisplay();
    }catch(e){
      display.textContent = 'Error';
      expression = '';
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', ()=>{
      const num = btn.dataset.number;
      const action = btn.dataset.action;
      if(num !== undefined){
        appendNumber(num);
        return;
      }
      if(action !== undefined){
        if(action === 'clear') return clearAll();
        if(action === 'delete') return deleteLast();
        if(action === '%'){
          // percentage: apply to last number
          try{
            const parts = expression.split(/([-+*/])/);
            let last = parts.pop();
            if(last === '' && parts.length){ last = parts.pop(); }
            const value = parseFloat(last.replace(',', '.'))/100;
            parts.push(String(value));
            expression = parts.join('');
            updateDisplay();
          }catch(e){display.textContent='Error'; expression='';}
          return;
        }
        if(action === '=') return compute();
        // otherwise operator like + - * /
        appendOperator(action);
      }
    });
  });

  // keyboard support
  window.addEventListener('keydown', (e)=>{
    if(e.key >= '0' && e.key <= '9') return appendNumber(e.key);
    if(e.key === '.' || e.key === ',') return appendNumber('.');
    if(['+','-','*','/'].includes(e.key)) return appendOperator(e.key);
    if(e.key === 'Enter' || e.key === '=') { e.preventDefault(); return compute(); }
    if(e.key === 'Backspace') return deleteLast();
    if(e.key === 'Escape') return clearAll();
    if(e.key === '%') return document.querySelector('[data-action="percent"]').click();
  });

  // init
  updateDisplay();
})();
