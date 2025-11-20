// ===== CONFIGURACIÓN =====
// Cambia la contraseña aquí (formato visible): 
const PASSWORD = "29/06/24"; // <-- Contraseña: día de nacimiento del bebé (DD/MM/AA)

// Versión normalizada (sólo dígitos) que se usará en las comparaciones
const PASSWORD_DIGITS = PASSWORD.replace(/\D/g, ''); // p.ej. "290624"

// Nivel 1: identificar cuál es la fecha correcta (data-id)
const LEVEL1_CORRECT = "date2"; // <-- Cambia la id de la fecha correcta si quieres

// Nivel 3: respuesta correcta para la pregunta (value del input)
const LEVEL3_CORRECT = "cafe"; // <-- Cambia la opción correcta

// Nivel 4: orden correcto de piezas (ids como strings)
const LEVEL4_ORDER = ["2","1","3"]; // <-- Cambia el orden correcto si quieres

const LEVEL1_ANSWER = "amor"; // <-- respuesta correcta del enigma (sin acentos, minúsculas)
// Puedes cambiar la frase desbloqueada aquí si prefieres:
const LEVEL1_PHRASE = "Te pienso en cada latido; gracias por existir conmigo.";

// Enlace que se abrirá al pulsar el corazón. Cambia esto por la URL deseada.
const HEART_LINK = "https://drive.google.com/file/d/1dMcpofRK8Z4UFDV1fWrSdkuArZ5Q9_Jp/view?usp=drive_link";

// ===== Elementos DOM =====
const lockScreen = document.getElementById("lock-screen");
const levelsWrap = document.getElementById("levels");
const passwordInput = document.getElementById("password-input");
const btnUnlock = document.getElementById("btn-unlock");
const pwdError = document.getElementById("pwd-error");

const level1 = document.getElementById("level-1");
const timelineItemsNodeList = document.querySelectorAll(".time-item");
const timelineItems = timelineItemsNodeList ? [...timelineItemsNodeList] : [];
const timelineReveal = document.getElementById("timeline-reveal");
const btnL1Next = document.getElementById("btn-l1-next");
const timelinePhoto = document.getElementById("timeline-photo");

const level2 = document.getElementById("level-2");
const hiddenHeart = document.getElementById("hidden-heart");

const level3 = document.getElementById("level-3");
const qForm = document.getElementById("q-form");
const qError = document.getElementById("q-error");

const level4 = document.getElementById("level-4");
const pieces = [...document.querySelectorAll(".piece")];
const puzzleReset = document.getElementById("puzzle-reset");
const puzzleMsg = document.getElementById("puzzle-msg");

const level5 = document.getElementById("level-5");

// ===== Funciones de utilidad =====
function showLevel(n){
	// Oculta todo y muestra el nivel n (1..5)
	document.querySelectorAll(".level").forEach((el,i)=>{
		if(i===n-1) el.classList.remove("hidden");
		else el.classList.add("hidden");
	});
}

function normalizeDigits(s){
	// Devuelve sólo dígitos de una cadena (ej. "29/06/24" -> "290624")
	return String(s || '').replace(/\D/g, '');
}

// Normalizador de texto: quita acentos, signos y minusculiza para comparar
function normalizeText(s){
	return String(s || '')
		.normalize('NFD').replace(/[\u0300-\u036f]/g, '') // quitar acentos
		.replace(/[^a-zA-Z0-9]/g,'') // sólo letras y números
		.toLowerCase();
}

// ===== Manejo de contraseña =====
btnUnlock.addEventListener("click", ()=>{
	const val = passwordInput.value.trim();

	// Comparamos versiones normalizadas (sólo dígitos) para aceptar 29/06/24, 290624, 29-06-24, etc.
	if(normalizeDigits(val) === PASSWORD_DIGITS){
		// éxito: ocultar pantalla de bloqueo y mostrar niveles
		lockScreen.classList.add("hidden");
		levelsWrap.classList.remove("hidden");
		// empezar en nivel 1
		showLevel(1);
		pwdError.textContent = "";
	} else {
		pwdError.textContent = "Contraseña incorrecta. Intenta de nuevo.";
	}
});

// También permitir Enter
passwordInput.addEventListener("keydown",(e)=>{
	if(e.key === "Enter") btnUnlock.click();
});

// ===== Nivel 1: timeline =====
if(timelinePhoto){
	// Cambia la foto mostrada en timelinePhoto src si existe en el HTML.
	timelinePhoto.src = "images/placeholder1.jpg";
}

if(timelineItems.length > 0){
	timelineItems.forEach(item=>{
		item.addEventListener("click", ()=>{
			const id = item.dataset.id;
			// Si es correcta se revela la foto y se habilita el botón "Siguiente nivel"
			if(id === LEVEL1_CORRECT){
				const timelineReveal = document.getElementById("timeline-reveal");
				const btnL1Next_local = document.getElementById("btn-l1-next");
				if(timelineReveal) timelineReveal.classList.remove("hidden");
				if(btnL1Next_local) btnL1Next_local.disabled = false;
			} else {
				item.animate([{transform:"scale(1)"},{transform:"scale(.95)"}],{duration:120,iterations:1});
			}
		});
	});
}

btnL1Next.addEventListener("click", ()=>{
	// Avanzar al nivel 2
	showLevel(2);
});

// ===== Nivel 2: corazón escondido (mejorado: evasivo) =====
if(hiddenHeart){
	// Área contenedora (si no existe, usar level2)
	const heartArea = document.getElementById('heart-area') || level2 || document.body;

	// Estilos iniciales seguros
	hiddenHeart.style.position = 'absolute';
	hiddenHeart.style.left = '82%';
	hiddenHeart.style.top = '20%';
	hiddenHeart.style.fontSize = '18px';
	hiddenHeart.style.transition = 'left .18s ease, top .18s ease, transform .12s ease';
	hiddenHeart.style.cursor = 'pointer';

	// Devuelve una posición aleatoria dentro del área (en %)
	function randPositionWithinArea(){
		const areaRect = heartArea.getBoundingClientRect();
		const btnRect = hiddenHeart.getBoundingClientRect();
		const padding = 8; // px de margen dentro del área
		const maxX = Math.max(0, areaRect.width - btnRect.width - padding*2);
		const maxY = Math.max(0, areaRect.height - btnRect.height - padding*2);
		const x = padding + Math.random() * maxX;
		const y = padding + Math.random() * maxY;
		return {
			left: (x / areaRect.width) * 100 + '%',
			top: (y / areaRect.height) * 100 + '%'
		};
	}

	// Mover el corazón si el cursor/touch está demasiado cerca
	function moveAwayIfClose(clientX, clientY){
		const heartRect = hiddenHeart.getBoundingClientRect();
		const hx = heartRect.left + heartRect.width / 2;
		const hy = heartRect.top + heartRect.height / 2;
		const dx = clientX - hx;
		const dy = clientY - hy;
		const dist = Math.sqrt(dx*dx + dy*dy);
		// umbral dinámico: entre 60 y 120 px según tamaño
		const threshold = Math.max(60, Math.min(120, 60 + Math.round(heartRect.width)));
		if(dist < threshold){
			const pos = randPositionWithinArea();
			hiddenHeart.style.left = pos.left;
			hiddenHeart.style.top = pos.top;
		}
	}

	// Pointer (mouse + touch pointer) mueve el corazón si te acercas
	heartArea.addEventListener('pointermove', (e) => {
		moveAwayIfClose(e.clientX, e.clientY);
	});

	// Al entrar al botón, hace un pequeño salto inicial (aumenta la dificultad)
	hiddenHeart.addEventListener('pointerenter', () => {
		const pos = randPositionWithinArea();
		hiddenHeart.style.left = pos.left;
		hiddenHeart.style.top = pos.top;
	});

	// Soporte táctil adicional: si mueves el dedo, también evita
	heartArea.addEventListener('touchmove', (e) => {
		const t = e.touches && e.touches[0];
		if(t) moveAwayIfClose(t.clientX, t.clientY);
	}, {passive: true});

	// Click exitoso: si lo logran tocar/clickear, primero quita los textos "puedes cambiar..." y luego abre el enlace
	hiddenHeart.addEventListener('click', () => {
		// Quitar nodos que contengan la frase "puedes cambiar" (insensible a mayúsculas)
		function removeChangeHints(){
			const nodes = Array.from(document.querySelectorAll('.small, p, span'));
			nodes.forEach(n=>{
				if(n && typeof n.textContent === 'string' && /puedes cambiar|puedes cambiar|poner un script/i.test(n.textContent)){
					n.remove();
				}
			});
		}

		removeChangeHints();

		// Opcional: ocultar la sección de niveles para que no se vea nada más
		if(levelsWrap) levelsWrap.classList.add('hidden');

		// Abrir el enlace en nueva pestaña (si HEART_LINK es válido)
		if(HEART_LINK && HEART_LINK !== "#" && HEART_LINK !== ""){
			window.open(HEART_LINK, '_blank', 'noopener');
		}
	});
}

// ===== Nivel 3: pregunta multiple-choice =====
qForm.addEventListener("submit", (e)=>{
	e.preventDefault();
	const form = new FormData(qForm);
	const ans = form.get("q");
	if(ans === LEVEL3_CORRECT){
		qError.textContent = "";
		showLevel(4);
	} else {
		qError.textContent = "Respuesta incorrecta. Intenta de nuevo.";
	}
});

// ===== Nivel 4: puzzle simple (tocar en orden) =====
let clickedSeq = [];
function resetPuzzle(){
	clickedSeq = [];
	puzzleMsg.textContent = "";
}
resetPuzzle();

pieces.forEach(p=>{
	p.addEventListener("click", ()=>{
		const id = p.dataset.id;
		clickedSeq.push(id);
		// feedback visual
		p.animate([{transform:"scale(1)"},{transform:"scale(.92)"}],{duration:120});
		// comprobar si la secuencia ya es demasiado larga o si coincide
		const soFar = clickedSeq.join(",");
		const targetSoFar = LEVEL4_ORDER.slice(0, clickedSeq.length).join(",");
		if(soFar !== targetSoFar){
			puzzleMsg.textContent = "Orden incorrecto. Reiniciando...";
			setTimeout(resetPuzzle,800);
			return;
		}
		// si completa y coincide
		if(clickedSeq.length === LEVEL4_ORDER.length){
			puzzleMsg.textContent = "¡Bien! Nivel completado.";
			setTimeout(()=> showLevel(5), 700);
		}
	});
});

puzzleReset.addEventListener("click", resetPuzzle);

// ===== Nivel 5: final =====
// Cambia la foto final solo si el elemento existe
const finalPhotoEl = document.getElementById("final-photo");
if(finalPhotoEl){
	finalPhotoEl.src = "images/placeholder2.jpg";
}

// ===== Notas adicionales =====
// - Para cambiar fotos: coloca imágenes en la carpeta images/ y edita los src en index.html o en las líneas anteriores.
// - Para cambiar pistas, textos o preguntas: edita el HTML en index.html o las constantes en la parte superior de este archivo.
// - Si quieres que el progreso persista entre recargas, puedes almacenar el nivel alcanzado en localStorage y leerlo al inicio.
// Fin.

// ===== Nivel 1: enigma =====
// Elementos del nuevo enigma (asegúrate de que coincidan los ids en index.html)
const riddleInput = document.getElementById("riddle-input");
const riddleSubmit = document.getElementById("riddle-submit");
const riddleError = document.getElementById("riddle-error");
const riddleReveal = document.getElementById("riddle-reveal");
const lovePhraseEl = document.getElementById("love-phrase");

// Lógica del enigma
if(riddleSubmit && riddleInput){
	riddleSubmit.addEventListener("click", function(){
		const ans = riddleInput.value.trim();
		if(!ans){
			riddleError.textContent = "Escribe una respuesta.";
			return;
		}
		// comparar versiones normalizadas
		if(normalizeText(ans) === normalizeText(LEVEL1_ANSWER)){
			// éxito: revelar frase, habilitar botón y avanzar al siguiente nivel automáticamente
			if(lovePhraseEl) lovePhraseEl.textContent = LEVEL1_PHRASE;
			if(riddleReveal) riddleReveal.classList.remove("hidden");
			if(btnL1Next) btnL1Next.disabled = false;

			// Mostrar la frase un momento y luego avanzar al Nivel 2
			setTimeout(()=> {
				showLevel(2);
			}, 800); // ajusta el tiempo si quieres más o menos pausa
			riddleError.textContent = "";
		} else {
			riddleError.textContent = "No es correcto. Intenta de nuevo.";
			// efecto visual breve
			riddleInput.animate([{transform:"translateX(0)"},{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"translateX(0)"}],{duration:240});
		}
	});
	// permitir Enter
	riddleInput.addEventListener("keydown", function(e){
		if(e.key === "Enter") riddleSubmit.click();
	});
}
