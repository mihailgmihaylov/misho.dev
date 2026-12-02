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

	// ----- Footer year -----
	var year = document.querySelector('.year');
	if (year) {
		year.textContent = String(new Date().getFullYear());
	}
}());
