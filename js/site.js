// misho.dev – theme toggle, mobile menu and active-section highlighting.
// No dependencies; the page works fully without this script.
(function () {
	'use strict';

	var root = document.documentElement;

	// ----- Theme toggle -----
	var themeButton = document.querySelector('.theme-toggle');
	var systemLight = window.matchMedia('(prefers-color-scheme: light)');

	function currentTheme() {
		return root.dataset.theme || (systemLight.matches ? 'light' : 'dark');
	}

	function labelThemeButton() {
		var next = currentTheme() === 'dark' ? 'light' : 'dark';
		themeButton.setAttribute('aria-label', 'Switch to ' + next + ' theme');
	}

	if (themeButton) {
		labelThemeButton();
		themeButton.addEventListener('click', function () {
			var next = currentTheme() === 'dark' ? 'light' : 'dark';
			root.dataset.theme = next;
			try {
				localStorage.setItem('theme', next);
			} catch {
				// Storage blocked (private mode): the choice lasts for this page view only.
			}
			labelThemeButton();
		});
		systemLight.addEventListener('change', labelThemeButton);
		root.classList.add('theme-ready');
	}

	// ----- Mobile menu -----
	var navToggle = document.querySelector('.nav-toggle');
	var navLinks = document.getElementById('nav-links');

	function closeMenu() {
		navLinks.classList.remove('open');
		navToggle.setAttribute('aria-expanded', 'false');
	}

	if (navToggle && navLinks) {
		navToggle.addEventListener('click', function () {
			var open = navLinks.classList.toggle('open');
			navToggle.setAttribute('aria-expanded', String(open));
		});
		navLinks.addEventListener('click', function (event) {
			if (event.target.closest('a')) {
				closeMenu();
			}
		});
		document.addEventListener('keydown', function (event) {
			if (event.key === 'Escape' && navLinks.classList.contains('open')) {
				closeMenu();
				navToggle.focus();
			}
		});	// Collapse the links only now that the menu button works (see css/site.css)
		root.classList.add('nav-ready');
	}

	// ----- Highlight the nav link of the section in view -----
	if ('IntersectionObserver' in window && navLinks) {
		var links = navLinks.querySelectorAll('a[href^="#"]');
		var byId = {};
		links.forEach(function (link) {
			byId[link.getAttribute('href').slice(1)] = link;
		});

		function highlightSection(entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) {
					return;
				}
				links.forEach(function (link) {
					link.removeAttribute('aria-current');
				});
				var active = byId[entry.target.id];
				if (active) {
					active.setAttribute('aria-current', 'true');
				}
			});
		}

		var observer;
		function observeSections() {
			if (observer) {
				observer.disconnect();
			}
			var height = root.clientHeight;
			observer = new IntersectionObserver(highlightSection, {
				rootMargin: (-height * 0.45) + 'px 0px ' + (-height * 0.5) + 'px 0px'
			});
			document.querySelectorAll('main section[id]').forEach(function (section) {
				observer.observe(section);
			});
		}

		observeSections();
		window.addEventListener('resize', observeSections);
	}

	// ----- Scroll motion -----
	// Typing prompts, staggered reveals, count-up stats, streaming talks and a
	// timeline that fills as you read. Skipped for prefers-reduced-motion;
	// content is only hidden once html.motion is set (see css/site.css).
	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	// Scroll gauge and the timeline fill run on one rAF per scroll frame
	var gauge = document.createElement('div');
	gauge.className = 'scroll-gauge';
	gauge.setAttribute('aria-hidden', 'true');
	document.body.appendChild(gauge);

	var timeline = document.querySelector('.timeline');
	var timelineEntries = [];
	if (timeline) {
		var fill = document.createElement('div');
		fill.className = 'timeline-fill';
		fill.setAttribute('aria-hidden', 'true');
		timeline.prepend(fill);
		timelineEntries = timeline.querySelectorAll(':scope > li');
	}

	var frameQueued = false;
	function onFrame() {
		frameQueued = false;
		var max = root.scrollHeight - window.innerHeight;
		gauge.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0).toFixed(4) + ')';
		if (timeline) {
			var mid = window.innerHeight * 0.5;
			var box = timeline.getBoundingClientRect();
			var progress = Math.max(0, Math.min(1, (mid - box.top) / box.height));
			timeline.style.setProperty('--fill', (progress * 100).toFixed(1) + '%');
			timelineEntries.forEach(function (li) {
				li.classList.toggle('passed', li.getBoundingClientRect().top < mid);
			});
		}
	}
	function queueFrame() {
		if (!frameQueued) {
			frameQueued = true;
			requestAnimationFrame(onFrame);
		}
	}
	window.addEventListener('scroll', queueFrame, { passive: true });
	window.addEventListener('resize', queueFrame);
	onFrame();

	// "tail -f" line under the talks log
	var talksLog = document.querySelector('.log');
	if (talksLog) {
		var tail = document.createElement('li');
		tail.className = 'tail-row';
		tail.setAttribute('aria-hidden', 'true');
		tail.innerHTML = '<span class="tail caret">tail -f talks.log</span>';
		talksLog.appendChild(tail);
	}

	if (!reduceMotion && 'IntersectionObserver' in window) {
		var typeText = function (el, text, speed, done) {
			var i = 0;
			el.textContent = '';
			var timer = setInterval(function () {
				i++;
				el.textContent = text.slice(0, i);
				if (i >= text.length) {
					clearInterval(timer);
					if (done) {
						done();
					}
				}
			}, speed);
		};

		var countUp = function (el) {
			var target = parseInt(el.textContent, 10);
			var start = null;
			var step = function (now) {
				if (start === null) {
					start = now;
				}
				var t = Math.min((now - start) / 1400, 1);
				el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
				if (t < 1) {
					requestAnimationFrame(step);
				}
			};
			el.textContent = '0';
			requestAnimationFrame(step);
		};

		// Section titles ("# about") type themselves when they scroll in
		var titles = [];
		document.querySelectorAll('.section-title').forEach(function (title) {
			var hash = title.querySelector('.hash');
			var text = ' ' + title.textContent.replace('#', '').trim();
			var span = document.createElement('span');
			span.textContent = text;
			span.style.visibility = 'hidden';
			title.setAttribute('aria-label', '#' + text);
			title.textContent = '';
			title.appendChild(hash);
			title.appendChild(span);
			titles.push({ el: title, span: span, text: text });
		});

		var groups = [
			'.hero-text > :not(.prompt)', '.hero-photo', '.stats > .stat', '.prose > *',
			'.photos > img', '.values > li', '.cards > *', '.log > li', '.note',
			'.timeline > li', '.section > .quote', '.skills > .panel', '.edu > li',
			'.videos > a', '.videos + p', '.contact-mail', '.links > li'
		];
		groups.forEach(function (selector) {
			document.querySelectorAll(selector).forEach(function (el) {
				var index = Array.prototype.indexOf.call(el.parentElement.children, el);
				var stagger = el.closest('.log') ? 140 : 90;
				el.classList.add('reveal');
				el.style.setProperty('--d', Math.min(index, 7) * stagger + 'ms');
			});
		});
		document.querySelectorAll('.tags').forEach(function (list) {
			Array.prototype.forEach.call(list.children, function (li, i) {
				li.style.setProperty('--d', 200 + i * 60 + 'ms');
			});
		});
		root.classList.add('motion');

		// Hero: type "whoami", then bring in the rest
		var prompt = document.querySelector('.prompt');
		var heroBits = document.querySelectorAll('.hero .reveal');
		if (prompt) {
			var sign = prompt.querySelector('.prompt-sign');
			var cmd = document.createElement('span');
			cmd.className = 'caret';
			prompt.textContent = '';
			prompt.appendChild(sign);
			prompt.appendChild(document.createTextNode(' '));
			prompt.appendChild(cmd);
			setTimeout(function () {
				typeText(cmd, 'whoami', 90, function () {
					heroBits.forEach(function (el) {
						el.classList.add('in');
					});
				});
			}, 300);
		}

		var revealObserver = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) {
					return;
				}
				var el = entry.target;
				revealObserver.unobserve(el);
				if (el.classList.contains('section-title')) {
					var item = titles.filter(function (t) {
						return t.el === el;
					})[0];
					item.span.style.visibility = 'visible';
					item.span.classList.add('caret');
					typeText(item.span, item.text, 55, function () {
						setTimeout(function () {
							item.span.classList.remove('caret');
						}, 1200);
					});
					return;
				}
				if (el.closest('.hero')) {
					return;
				}
				el.classList.add('in');
				var value = el.querySelector('.stat-value');
				if (value) {
					countUp(value);
				}
			});
		}, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

		document.querySelectorAll('.reveal, .section-title, .tags').forEach(function (el) {
			revealObserver.observe(el);
		});
	}

	// ----- Footer year -----
	var year = document.querySelector('.year');
	if (year) {
		year.textContent = String(new Date().getFullYear());
	}
}());
