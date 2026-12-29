'use strict';
document.documentElement.classList.toggle('can-rotate',DPRotate.can);
document.addEventListener('click',e=>{if(e.target.closest('[data-rotate]')){DPRotate.toggle();document.activeElement.blur();}},true);
