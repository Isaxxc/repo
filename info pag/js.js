  // ===== CLASE PARA FRAGMENTOS DE CÓDIGO =====
        class Codigo {
            constructor(x, y, texto, correcto) {
                this.x = x;
                this.y = y;
                this.texto = texto;
                this.correcto = correcto;
                this.width = 100;
                this.height = 25;
                this.velocidad = 2;
            }

            mover() {
                this.y += this.velocidad;
            }

            dibujar(ctx) {
                // Fondo del fragmento
                ctx.fillStyle = this.correcto ? '#00ff00' : '#ff4444';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                
                // Borde brillante
                ctx.strokeStyle = this.correcto ? '#00cc00' : '#cc0000';
                ctx.lineWidth = 2;
                ctx.strokeRect(this.x, this.y, this.width, this.height);
                
                // Texto del código
                ctx.fillStyle = '#000000';
                ctx.font = '12px monospace';
                ctx.textAlign = 'center';
                ctx.fillText(this.texto, this.x + this.width/2, this.y + 16);
            }

            colisionaCon(nave) {
                return this.y + this.height >= nave.y && 
                       this.x < nave.x + nave.width && 
                       this.x + this.width > nave.x;
            }
        }

        // ===== CLASE PARA LA NAVE =====
        class Nave {
            constructor(x, y) {
                this.x = x;
                this.y = y;
                this.width = 50;
                this.height = 30;
                this.velocidad = 8;
            }

            moverIzquierda() {
                if (this.x > 0) {
                    this.x -= this.velocidad;
                }
            }

            moverDerecha(canvasWidth) {
                if (this.x < canvasWidth - this.width) {
                    this.x += this.velocidad;
                }
            }

            dibujar(ctx) {
                // Cuerpo de la nave
                ctx.fillStyle = '#00c8ff';
                ctx.fillRect(this.x, this.y, this.width, this.height);
                
                // Detalles de la nave
                ctx.fillStyle = '#0099cc';
                ctx.fillRect(this.x + 10, this.y + 5, 30, 20);
                
                // Propulsores
                ctx.fillStyle = '#ffff00';
                ctx.fillRect(this.x + 5, this.y + this.height, 10, 5);
                ctx.fillRect(this.x + 35, this.y + this.height, 10, 5);
                
                // Brillo
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(this.x, this.y, this.width, this.height);
            }
        }

        // ===== CLASE PRINCIPAL DEL JUEGO =====
        class JuegoEspacial {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                this.collectSound = document.getElementById('collectSound');
                
                // Inicializar nave
                this.nave = new Nave(225, 350);
                
                // Códigos válidos e inválidos
                this.codigosBuenos = [
                    '<div>', '</html>', '{color:blue}', 'function()', 
                    'print()', 'def main():', 'import sys', '<head>',
                    '.class{}', 'let var =', 'const x =', 'return'
                ];
                this.codigosMalos = [
                    '<dog>', '++html++', '@wrong@', 'functoin()', 
                    'pritn()', 'def main(', 'impor sys', '<hed>',
                    '.clas{}', 'lett var', 'cosnt x', 'retrun'
                ];
                
                this.fragmentos = [];
                this.puntaje = 0;
                this.juegoActivo = false;
                this.intervaloCreacion = null;
                
                // Variables del mini juego de estrellas
                this.miniJuegoActivo = false;
                this.puntuacionEstrellas = 0;
                this.estrella = document.getElementById("estrella");
                this.juegoArea = document.getElementById("juegoArea");
                this.puntuacionTexto = document.getElementById("puntuacion");
                
                this.inicializarEventos();
                this.inicializarFondoEstrellado();
            }

            inicializarEventos() {
                // Eventos de teclado para mover nave
                document.addEventListener('keydown', (e) => this.manejarTeclas(e));
                
                // Eventos de botones del juego principal
                document.getElementById('startCodeGame').addEventListener('click', () => this.iniciarJuego());
                document.getElementById('stopCodeGame').addEventListener('click', () => this.detenerJuego());
                document.getElementById('exitCodeGame').addEventListener('click', () => this.salirJuego());
                
                // Eventos del mini juego de estrellas
                document.getElementById('startStarGame').addEventListener('click', () => this.iniciarMiniJuego());
                document.getElementById('stopStarGame').addEventListener('click', () => this.detenerMiniJuego());
                document.getElementById('exitStarGame').addEventListener('click', () => this.salirMiniJuego());
                
                // Evento para atrapar estrellas
                this.estrella.addEventListener("click", () => this.atraparEstrella());
            }

            inicializarFondoEstrellado() {
                this.starfield = document.getElementById('starfield');
                this.starCtx = this.starfield.getContext('2d');
                this.starfield.width = window.innerWidth;
                this.starfield.height = window.innerHeight;
                
                this.estrellas = [];
                const numEstrellas = 200;
                
                for (let i = 0; i < numEstrellas; i++) {
                    this.estrellas.push({
                        x: Math.random() * this.starfield.width,
                        y: Math.random() * this.starfield.height,
                        radio: Math.random() * 2 + 0.5,
                        velocidad: Math.random() * 0.5 + 0.1,
                        brillo: Math.random()
                    });
                }
                
                this.animarFondo();
            }

            dibujarEstrellas() {
                this.starCtx.clearRect(0, 0, this.starfield.width, this.starfield.height);
                
                this.estrellas.forEach(estrella => {
                    this.starCtx.beginPath();
                    this.starCtx.arc(estrella.x, estrella.y, estrella.radio, 0, Math.PI * 2);
                    this.starCtx.fillStyle = `rgba(255, 255, 255, ${estrella.brillo})`;
                    this.starCtx.fill();
                    
                    // Efecto de parpadeo
                    estrella.brillo += (Math.random() - 0.5) * 0.1;
                    estrella.brillo = Math.max(0.1, Math.min(1, estrella.brillo));
                });
            }

            actualizarEstrellas() {
                this.estrellas.forEach(estrella => {
                    estrella.y += estrella.velocidad;
                    if (estrella.y > this.starfield.height) {
                        estrella.y = -5;
                        estrella.x = Math.random() * this.starfield.width;
                    }
                });
            }

            animarFondo() {
                this.actualizarEstrellas();
                this.dibujarEstrellas();
                requestAnimationFrame(() => this.animarFondo());
            }

            manejarTeclas(e) {
                if (this.juegoActivo) {
                    switch(e.key) {
                        case 'ArrowLeft':
                        case 'a':
                        case 'A':
                            this.nave.moverIzquierda();
                            break;
                        case 'ArrowRight':
                        case 'd':
                        case 'D':
                            this.nave.moverDerecha(this.canvas.width);
                            break;
                    }
                }
            }

            crearFragmento() {
                const esBueno = Math.random() > 0.4; // 60% códigos buenos
                const codigos = esBueno ? this.codigosBuenos : this.codigosMalos;
                const texto = codigos[Math.floor(Math.random() * codigos.length)];
                
                const x = Math.random() * (this.canvas.width - 100);
                this.fragmentos.push(new Codigo(x, -30, texto, esBueno));
            }

            actualizarJuego() {
                if (!this.juegoActivo) return;

                // Limpiar canvas con fondo espacial
                const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                gradient.addColorStop(0, '#000005');
                gradient.addColorStop(1, '#000011');
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

                // Dibujar estrellas de fondo en el canvas
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
                for (let i = 0; i < 30; i++) {
                    const x = Math.random() * this.canvas.width;
                    const y = Math.random() * this.canvas.height;
                    this.ctx.fillRect(x, y, 1, 1);
                }

                // Dibujar nave
                this.nave.dibujar(this.ctx);

                // Actualizar y dibujar fragmentos
                for (let i = this.fragmentos.length - 1; i >= 0; i--) {
                    const fragmento = this.fragmentos[i];
                    fragmento.mover();
                    fragmento.dibujar(this.ctx);

                    // Verificar colisión
                    if (fragmento.colisionaCon(this.nave)) {
                        if (fragmento.correcto) {
                            this.puntaje += 10;
                            this.reproducirSonido();
                        } else {
                            this.puntaje = Math.max(0, this.puntaje - 5);
                        }
                        this.fragmentos.splice(i, 1);
                    } else if (fragmento.y > this.canvas.height) {
                        this.fragmentos.splice(i, 1);
                    }
                }

                // Mostrar puntaje
                this.ctx.fillStyle = '#00c8ff';
                this.ctx.font = 'bold 20px Arial';
                this.ctx.textAlign = 'left';
                this.ctx.fillText(`Puntaje: ${this.puntaje}`, 10, 30);

                // Mostrar controles
                this.ctx.fillStyle = '#ffffff';
                this.ctx.font = '14px Arial';
                this.ctx.fillText('Usa ← → o A/D para mover', 10, this.canvas.height - 10);

                requestAnimationFrame(() => this.actualizarJuego());
            }

            reproducirSonido() {
                try {
                    this.collectSound.currentTime = 0;
                    this.collectSound.play().catch(e => console.log('No se pudo reproducir sonido'));
                } catch (e) {
                    console.log('Audio no disponible');
                }
            }

            iniciarJuego() {
                if (!this.juegoActivo) {
                    this.juegoActivo = true;
                    this.fragmentos = [];
                    this.puntaje = 0;
                    this.nave.x = 225; // Reiniciar posición
                    
                    this.intervaloCreacion = setInterval(() => this.crearFragmento(), 1200);
                    this.actualizarJuego();
                    
                    console.log('🚀 Juego de códigos iniciado');
                }
            }

            detenerJuego() {
                this.juegoActivo = false;
                if (this.intervaloCreacion) {
                    clearInterval(this.intervaloCreacion);
                }
                console.log('⏹️ Juego pausado');
            }

            salirJuego() {
                this.detenerJuego();
                
                // Limpiar canvas
                const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                gradient.addColorStop(0, '#000005');
                gradient.addColorStop(1, '#000011');
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                
                // Mensaje de despedida
                this.ctx.fillStyle = '#00c8ff';
                this.ctx.font = 'bold 24px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('¡Gracias por jugar!', this.canvas.width/2, this.canvas.height/2);
                this.ctx.fillStyle = '#ffffff';
                this.ctx.font = '16px Arial';
                this.ctx.fillText(`Puntaje final: ${this.puntaje}`, this.canvas.width/2, this.canvas.height/2 + 30);
                
                console.log(`🎮 Juego terminado. Puntaje final: ${this.puntaje}`);
            }

            // ===== MINI JUEGO DE ESTRELLAS =====
            iniciarMiniJuego() {
                if (this.miniJuegoActivo) return;
                
                this.miniJuegoActivo = true;
                this.puntuacionEstrellas = 0;
                this.actualizarPuntuacionMostrada();
                this.moverEstrella();
                this.estrella.style.display = "block";
                
                console.log('⭐ Mini juego de estrellas iniciado');
            }

            detenerMiniJuego() {
                this.miniJuegoActivo = false;
                this.estrella.style.display = "none";
                console.log('⏸️ Mini juego pausado');
            }

            salirMiniJuego() {
                this.detenerMiniJuego();
                const puntajeFinal = this.puntuacionEstrellas;
                this.puntuacionEstrellas = 0;
                this.actualizarPuntuacionMostrada();
                alert(`¡Gracias por jugar! Estrellas capturadas: ${puntajeFinal}`);
                console.log(`⭐ Mini juego terminado. Estrellas: ${puntajeFinal}`);
            }

            moverEstrella() {
                if (!this.miniJuegoActivo) return;

                const maxX = this.juegoArea.clientWidth - 30;
                const maxY = this.juegoArea.clientHeight - 30;
                const x = Math.random() * maxX;
                const y = Math.random() * maxY;

                this.estrella.style.left = `${x}px`;
                this.estrella.style.top = `${y}px`;

                // Cambiar posición cada 1.5 segundos
                setTimeout(() => this.moverEstrella(), 1500);
            }

            atraparEstrella() {
                if (!this.miniJuegoActivo) return;

                this.puntuacionEstrellas++;
                this.actualizarPuntuacionMostrada();
                this.reproducirSonido();

                // Efecto visual al atrapar
                this.estrella.style.transform = 'scale(1.5)';
                setTimeout(() => {
                    this.estrella.style.transform = 'scale(1)';
                }, 200);
            }

            actualizarPuntuacionMostrada() {
                this.puntuacionTexto.textContent = `Puntos: ${this.puntuacionEstrellas}`;
            }
        }

        // ===== FUNCIONES DE MODALES =====
        function mostrarDisenoUI() {
            document.getElementById('modalDisenoUI').style.display = 'block';
        }

        function cerrarDisenoUI() {
            document.getElementById('modalDisenoUI').style.display = 'none';
        }

        function mostrarFlujoProceso() {
            document.getElementById('modalFlujo').style.display = 'block';
        }

        function cerrarFlujoProceso() {
            document.getElementById('modalFlujo').style.display = 'none';
        }

        // ===== INICIALIZACIÓN =====
        document.addEventListener('DOMContentLoaded', function() {
            // Inicializar el juego
            const juego = new JuegoEspacial();

            // Eventos para modal de diseño técnico
            document.getElementById("btnInfoTecnica").onclick = function() {
                document.getElementById("modalInfo").style.display = "block";
            }

            // Cerrar modales
            document.querySelectorAll(".cerrar").forEach(btn => {
                btn.onclick = function() {
                    this.closest('.modal').style.display = "none";
                }
            });

            // Cerrar modal al hacer clic fuera
            window.onclick = function(event) {
                if (event.target.classList.contains('modal')) {
                    event.target.style.display = "none";
                }
            }

            // Redimensionar canvas del fondo al cambiar tamaño de ventana
            window.addEventListener('resize', function() {
                juego.starfield.width = window.innerWidth;
                juego.starfield.height = window.innerHeight;
            });

            console.log('🚀 Sistema espacial inicializado correctamente');
        });