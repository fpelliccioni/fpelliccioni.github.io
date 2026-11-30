/* UI controller for al-Khwarizmi. The interpreter and operation counters remain in main.js. */
var lines = [];
var prevLine = '';
var myInterpreter;
var quickSession;
var iterators_colors = [
  '#afafff',
  '#ffaff7',
  '#fdffaf',
  '#affffb',
  '#ffe2af',
  '#d0afff',
  '#e1ffaf',
  '#ffafb9',
];
var iterators_int = {},
  iterators_gui = {},
  predicates = [],
  sequences = {},
  variables = {},
  tracks = [],
  track_data = [],
  skipped = [];
var stats_it_moves = 0,
  stats_it_cmps = 0,
  stats_pred_appls = 0,
  stats_swaps = 0,
  stats_assigments = 0;
var snippets = {},
  snippets_cat = {},
  global_std_code = '',
  global_std_code_debug = '',
  global_std_code_extra = '';
var chartCtx = null,
  myChart = null,
  two,
  two_width = 960,
  two_height = 400;
var params = new URLSearchParams(location.search);
var user = LabLibrary.user;
var repo = LabLibrary.repo;

(function () {
  if (user === 'fpelliccioni' && repo === 'tao-js') {
    for (const key of ['snippet', 'function']) {
      if (params.get(key) === 'count_if_basis') params.set(key, 'count_if');
    }
  }
  var es = document.documentElement.lang === 'es';
  var legacyCppPilot = params.get('pilot') === 'cpp';
  var manualCpp = params.get('cpp') === 'manual' || legacyCppPilot;
  var preferredImplementation = params.get('impl') === 'cpp' || legacyCppPilot ? 'cpp' : 'ts';
  var cppPilot = false;
  var forceBrowserCpp = params.get('compile') === 'browser';
  var cppBrowserWorker = document.currentScript.dataset.cppBrowserWorker;
  var currentExample = '';
  var activeDraft = '';
  var draftIncludes = [];
  var directDraft = false;
  var implementationSwitch = document.querySelector('.implementation-switch');
  var implementationButtons = implementationSwitch.querySelectorAll('button');
  var embeddedInBook = params.get('embed') === 'book';
  var editor = document.getElementById('codeArea');
  var editorSyntax = document.createElement('pre');
  editorSyntax.id = 'editorSyntax';
  editorSyntax.setAttribute('aria-hidden', 'true');
  editorSyntax.hidden = true;
  var editorSyntaxCode = document.createElement('code');
  editorSyntax.appendChild(editorSyntaxCode);
  editor.before(editorSyntax);
  var lastHighlightedCode;
  var lastHighlightedLanguage;

  function syncEditorSyntaxScroll() {
    editorSyntaxCode.style.transform =
      'translate(' + -editor.scrollLeft + 'px, ' + -editor.scrollTop + 'px)';
  }

  function updateEditorSyntax() {
    if (!editor.getClientRects().length || typeof LabSyntax === 'undefined') {
      editorSyntax.hidden = true;
      return;
    }
    if (editor.value !== lastHighlightedCode || editorLanguage !== lastHighlightedLanguage) {
      editorSyntaxCode.innerHTML = LabSyntax.highlight(editor.value, editorLanguage) + ' ';
      lastHighlightedCode = editor.value;
      lastHighlightedLanguage = editorLanguage;
    }
    editorSyntax.hidden = false;
    editor.classList.add('has-syntax-preview');
    syncEditorSyntaxScroll();
  }

  var select = document.getElementById('exampleSelect');
  var status = document.getElementById('sessionStatus');
  var testInput = document.getElementById('testInput');
  var includeView = document.getElementById('showCppIncludes');
  var highlightedCodePanel = document.getElementById('codeHighlightPre');
  var executionCodeLabel = highlightedCodePanel.getAttribute('aria-label');
  var dependencyPreview;
  var dependencyPreviewRequest;
  var exampleInputs = Object.create(null);
  var currentInputs = [];
  var currentInput = 0;
  var sourceDirty = false;
  var ready = false;
  var mode = 'loading';
  var exampleNames = [];
  var functionSources = {};
  var bookReferences = Object.create(null);
  var algorithmDocumentation = Object.create(null);
  var bibliography = document.createElement('section');
  bibliography.className = 'editor-references';
  bibliography.setAttribute('aria-labelledby', 'editorReferencesTitle');
  bibliography.hidden = true;
  var bibliographyTitle = document.createElement('h3');
  bibliographyTitle.id = 'editorReferencesTitle';
  bibliographyTitle.textContent = es ? 'Referencias bibliográficas' : 'Book references';
  var bibliographyList = document.createElement('ul');
  bibliography.append(bibliographyTitle, bibliographyList);
  if (!embeddedInBook) document.querySelector('.editor-footer').after(bibliography);

  function renderBookReferences(name) {
    if (embeddedInBook) return;
    var references = bookReferences[name] || [];
    if (activeDraft && !references.some(reference => reference.startsWith('Elements of Programming,'))) {
      references = [es ? 'Elements of Programming, borrador C++.' : 'Elements of Programming, C++ draft.', ...references];
    }
    bibliographyList.replaceChildren();
    bibliography.hidden = !references.length;
    for (var reference of references) {
      var item = document.createElement('li');
      var url = '';
      if (reference.startsWith('Elements of Programming,')) {
        var page = /\bpp?\. (\d+)/.exec(reference);
        url = es ? '/eop-interactivo/' : '/interactive-eop/';
        var query = new URLSearchParams();
        if (page) query.set('page', page[1]);
        if (directDraft) {
          query.set('draft', name);
        } else if (cppPilot) {
          query.set('snippet', name);
          query.set('impl', 'cpp');
          if (manualCpp) query.set('cpp', 'manual');
        } else if (new URLSearchParams(location.search).get('impl') === 'ts') {
          query.set('impl', 'ts');
        }
        if (query.size) url += '?' + query;
      } else if (reference.startsWith('From Mathematics to Generic Programming,')) {
        var chapter = /\bch\. (\d+)/.exec(reference);
        url = chapter
          ? 'https://www.fm2gp.com/code/ch' + chapter[1].padStart(2, '0') + '.h'
          : 'https://www.fm2gp.com/downloads.html';
      }
      if (url) {
        var link = document.createElement('a');
        link.href = url;
        link.textContent = reference;
        item.appendChild(link);
      } else item.textContent = reference;
      bibliographyList.appendChild(item);
    }
  }

  var t = es
    ? {
        loading: 'Cargando biblioteca',
        preparingCpp: 'Preparando C++…',
        compilingCpp: 'Compilando C++ en el navegador…',
        loadingDependencies: 'Preparando dependencias…',
        noDependencies: 'Este código no usa dependencias del catálogo.',
        dependencies: 'Dependencias',
        dependencyCode: 'Código con dependencias',
        ready: 'Listo para iniciar',
        executing: 'Sesión en curso',
        finished: 'Ejecución finalizada',
        error: 'Revisá el mensaje de error',
        reference: 'Referencia del algoritmo',
        custom: 'Código personalizado',
        editing: 'Edición',
        viewing: 'Ejecución',
        copied: 'Código copiado',
        errorsCopied: 'Errores copiados',
        errorCopyFailed: 'No se pudieron copiar los errores.',
        copyFailed: 'No se pudo copiar. Seleccioná el código y copialo.',
        loadFailed: 'No pudimos cargar la biblioteca. Comprobá la conexión y volvé a intentarlo.',
        notFound: 'No encontramos el ejemplo solicitado. Elegí otro en el selector.',
        functionNotFound:
          'No encontramos el algoritmo solicitado. Podés elegir un ejemplo para continuar.',
        changed: '¿Querés reemplazar el código que editaste por este ejemplo?',
      }
    : {
        loading: 'Loading library',
        preparingCpp: 'Preparing C++…',
        compilingCpp: 'Compiling C++ in the browser…',
        loadingDependencies: 'Preparing dependencies…',
        noDependencies: 'This code does not use catalog dependencies.',
        dependencies: 'Dependencies',
        dependencyCode: 'Code with dependencies',
        ready: 'Ready to start',
        executing: 'Session in progress',
        finished: 'Execution finished',
        error: 'Check the error message',
        reference: 'Algorithm reference',
        custom: 'Custom code',
        editing: 'Editing',
        viewing: 'Execution',
        copied: 'Code copied',
        errorsCopied: 'Errors copied',
        errorCopyFailed: 'Could not copy the errors.',
        copyFailed: 'Could not copy. Select the code and copy it manually.',
        loadFailed: 'We could not load the library. Check your connection and try again.',
        notFound: 'The requested example was not found. Choose another from the selector.',
        functionNotFound: 'The requested algorithm was not found. Choose an example to continue.',
        changed: 'Replace your edited code with this example?',
      };

  function byId(id) {
    return document.getElementById(id);
  }
  function updateIncludeView() {
    var typescript = ready && editorLanguage === 'typescript' && mode !== 'reference';
    includeView.closest('label').hidden = !typescript && !browserCppInput();
    includeView.disabled = commandPending || (mode !== 'ready' && mode !== 'error');
  }
  function setMode(next) {
    mode = next;
    document.body.dataset.mode = next;
    status.textContent = activeDraft && next === 'ready'
      ? (es ? 'Borrador C++' : 'C++ draft')
      : t[next] || next;
    testInput.disabled = next !== 'ready';
    updateImplementationSwitch();
    updateIncludeView();
    var executing = next === 'executing' || next === 'finished';
    byId('startButton').hidden = executing || next === 'reference';
    byId('startButton').style.display = executing || next === 'reference' ? 'none' : 'inline-flex';
    byId('startButton').disabled = !ready || !editor.value.trim();
    byId('stepButton').hidden = !executing;
    byId('stepButton').style.display = executing ? 'inline-flex' : 'none';
    byId('stepButton').disabled = next !== 'executing';
    byId('restartButton').style.display = 'inline-flex';
    byId('restartButton').disabled = !executing;
    byId('editButton').style.display = 'inline-flex';
    var canFocusEditor = (cppPilot || dependencyPreview) && (next === 'ready' || next === 'error');
    byId('editButton').disabled =
      !canFocusEditor && !executing && next !== 'reference' && !(next === 'error' && editor.style.display === 'none');
    byId('editorMode').textContent =
      executing || next === 'reference' ? t.viewing : dependencyPreview ? t.dependencies : t.editing;
    syncEmptyStates();
    if (next === 'ready') scheduleCppCompilation();
  }
  function syncEmptyStates() {
    var hasScene = two && two.scene.children.length > 0;
    var empty = byId('visualEmpty');
    empty.hidden = !!hasScene || mode === 'reference';
    if (!empty.hidden) {
      empty.textContent = mode === 'executing'
        ? (es ? 'Avanzá hasta que el código cree datos para mostrar.' : 'Step through until the code creates data to display.')
        : mode === 'finished'
          ? (es ? 'Esta ejecución no generó datos para mostrar.' : 'This run produced no data to display.')
          : (es ? 'Iniciá la ejecución para ver los datos.' : 'Start the execution to see the data.');
    }
    byId('stateEmpty').hidden = !!byId('hg-right-x-a').textContent.trim();
    byId('metricsEmpty').hidden = !!byId('hg-right-x-b').textContent.trim();
    byId('outputEmpty').hidden = !!byId('hg-right-y').textContent.trim();
    byId('logEmpty').hidden = !!byId('hg-right-b-b-data').value.trim();
  }
  function displayedCode() {
    return editor.getClientRects().length ? editor.value : dependencyPreview ?? quickSession?.source ?? editor.value;
  }
  function updateEditor() {
    updateEditorSyntax();
    var count = displayedCode().split('\n').length;
    byId('lineNumbers').textContent = Array.from({ length: count }, function (_, n) {
      return n + 1;
    }).join('\n');
    var before = editor.value.slice(0, editor.selectionStart);
    var row = before.split('\n').length;
    var column = before.length - before.lastIndexOf('\n');
    byId('editorPosition').textContent = 'Ln ' + row + ', Col ' + column;
    byId('copyCode').disabled = !editor.value;
    if (mode === 'ready' || mode === 'error')
      byId('startButton').disabled = !ready || !editor.value.trim();
  }
  function showProblem(message, retry) {
    byId('loadError').hidden = false;
    byId('loadErrorMessage').textContent = message;
    byId('retryLoad').hidden = !retry;
    setMode('error');
  }
  function clearProblem() {
    byId('loadError').hidden = true;
  }
  var visualStage = byId('hg-right-a').parentElement;
  function fitCanvas() {
    if (!two) return;
    var renderer = two.renderer;
    var bounds = renderer.domElement.getBBox();
    var width = Math.max(1, Math.ceil(bounds.x + bounds.width + 2));
    var height = Math.max(1, Math.ceil(bounds.y + bounds.height + 2));
    // Size only the drawing, and keep Two.js from restoring stale dimensions on its next frame.
    two.width = width;
    two.height = height;
    if (renderer.width !== width || renderer.height !== height) renderer.setSize(width, height);
  }
  function resizeCanvas() {
    if (!two) return;
    if (mode !== 'executing' && mode !== 'finished' && mode !== 'reference') {
      two_width = Math.max(960, visualStage.offsetWidth);
      two_height = Math.max(300, visualStage.offsetHeight);
      setSizes();
    }
    fitCanvas();
  }
  function javascriptValue(value) {
    if (Array.isArray(value)) return '[' + Array.from(value, javascriptValue).join(', ') + ']';
    if (typeof value === 'bigint') return String(value) + 'n';
    if (Object.is(value, -0)) return '-0';
    if (value === null || typeof value === 'object' || typeof value === 'string') return JSON.stringify(value);
    return String(value);
  }

  function drawLabScope(scope) {
    var copyTargets = [];
    drawScope(scope, (group, name, value) => copyTargets.push({ group, name, value }));
    two.update();
    var svg = two.renderer.domElement;
    for (const { group, name, value } of copyTargets) {
      const target = svg.getElementById(group.id);
      if (!target) continue;
      const label = es ? 'Copiar ' + name : 'Copy ' + name;
      target.setAttribute('data-copy-value', name);
      target.setAttribute('role', 'button');
      target.setAttribute('aria-label', label);
      target.setAttribute('tabindex', '0');
      var title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = label;
      target.prepend(title);
      const copy = async () => {
        try {
          await navigator.clipboard.writeText(typeof value === 'string' ? value : javascriptValue(value));
          status.textContent = es ? name + ' copiado al portapapeles' : 'Copied ' + name + ' to the clipboard';
        } catch {
          status.textContent = es ? 'No se pudo copiar ' + name : 'Could not copy ' + name;
        }
      };
      target.addEventListener('click', event => {
        event.stopPropagation();
        copy();
      });
      target.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        copy();
      });
    }
    fitCanvas();
  }

  if (
    typeof Two === 'undefined' ||
    typeof LabQuickJS === 'undefined' ||
    typeof window.acorn === 'undefined' ||
    typeof LabSyntax === 'undefined' ||
    typeof startButton !== 'function' ||
    typeof setSizes !== 'function'
  ) {
    showProblem(
      es
        ? 'No se pudieron cargar los componentes del laboratorio. Actualizá la página para intentarlo de nuevo.'
        : 'The lab components could not be loaded. Refresh the page to try again.',
      false,
    );
    return;
  }
  two = new Two({ width: two_width, height: two_height, autostart: true }).appendTo(
    byId('sequence'),
  );
  setSizes();
  resizeCanvas();
  if (window.ResizeObserver) new ResizeObserver(resizeCanvas).observe(visualStage);
  window.addEventListener('resize', resizeCanvas);

  var declarations = '';
  var typecheckWorkerUrl = document.currentScript?.dataset.typecheckWorker;
  var typecheckWorker;

  function checkEditorTypes() {
    if (!typecheckWorker) typecheckWorker = new Worker(typecheckWorkerUrl);
    var worker = typecheckWorker;
    return new Promise(function (resolve, reject) {
      function clearHandlers() {
        clearTimeout(timer);
        worker.onmessage = null;
        worker.onerror = null;
      }

      function fail(error) {
        clearHandlers();
        worker.terminate();
        typecheckWorker = null;
        reject(error);
      }

      var timer = setTimeout(function () { fail(new Error('Type check timed out.')); }, 15000);
      worker.onerror = function (event) {
        fail(new Error(event.message || 'Type checking failed.'));
      };
      worker.onmessage = function ({ data }) {
        if (data.error) return fail(new Error(data.error));
        clearHandlers();
        resolve(data.diagnostics);
      };
      worker.postMessage({ source: editor.value, declarations: declarations });
    });
  }

  var commandPending = false;
  var typedSources = Object.create(null);
  var editorLanguage = 'javascript';
  var cppIdleDelay = 2500;
  var cppCompileTimer;
  var cppPreparation;
  var composingSource = false;

  function browserCppInput() {
    if (!cppPilot || !editor.value.trim()) return;
    if (!activeDraft && !forceBrowserCpp && editor.value === LabCppPilot.sourceFor(currentExample)) return;
    return {
      name: activeDraft || currentExample, source: editor.value, draft: Boolean(activeDraft),
      hints: draftIncludes, debugDependencies: includeView.checked,
      published: activeDraft && !forceBrowserCpp
        ? LabCppPilot.publishedDraftProgram(currentExample, editor.value, includeView.checked)
        : undefined,
    };
  }

  function matchesCppPreparation(input) {
    return cppPreparation?.input.name === input.name && cppPreparation.input.source === input.source &&
      cppPreparation.input.draft === input.draft &&
      cppPreparation.input.debugDependencies === input.debugDependencies;
  }

  function cancelCppPreparation() {
    clearTimeout(cppCompileTimer);
    cppPreparation?.controller.abort();
    cppPreparation = undefined;
  }

  function prepareCpp(input) {
    clearTimeout(cppCompileTimer);
    if (matchesCppPreparation(input)) return cppPreparation;
    cancelCppPreparation();
    var preparation = { input, controller: new AbortController(), complete: false, compiling: false };
    preparation.promise = LabCppPilot.compileBrowserProgram(input, cppBrowserWorker, es, preparation.controller.signal, function () {
      preparation.compiling = true;
      if (cppPreparation === preparation && document.body.dataset.startingSession === 'true') {
        status.textContent = t.compilingCpp;
      }
    })
      .then(function (program) {
        preparation.complete = true;
        return program;
      });
    // An idle compilation leaves diagnostics for Start or the dependency preview.
    preparation.promise.catch(function () {});
    cppPreparation = preparation;
    return preparation;
  }

  function scheduleCppCompilation() {
    clearTimeout(cppCompileTimer);
    var input = browserCppInput();
    if (input && matchesCppPreparation(input)) return;
    if (cppPreparation) cancelCppPreparation();
    if (!input || !canPrepareCpp()) return;
    cppCompileTimer = setTimeout(function () {
      if (!canPrepareCpp()) return;
      var current = browserCppInput();
      if (current) prepareCpp(current);
    }, cppIdleDelay);
  }

  function canPrepareCpp() {
    return ready && !commandPending && !composingSource && !document.hidden &&
      (mode === 'ready' || mode === 'error') && LabCppPilot.supported();
  }

  function closeDependencyPreview() {
    dependencyPreviewRequest = undefined;
    if (!dependencyPreview) return;
    dependencyPreview = undefined;
    editor.style.display = 'inline';
    highlightedCodePanel.style.display = 'none';
    highlightedCodePanel.setAttribute('aria-label', executionCodeLabel);
  }

  function showDependencyPreview(source) {
    if (source === editor.value) {
      status.textContent = t.noDependencies;
      return;
    }
    dependencyPreview = source;
    editor.style.display = 'none';
    highlightedCodePanel.style.display = 'block';
    highlightedCodePanel.setAttribute('aria-label', t.dependencyCode);
    renderLabCode(source, editorLanguage);
    highlightedCodePanel.scrollTo(0, 0);
    setMode('ready');
    updateEditor();
  }

  async function toggleDependencyPreview() {
    if (commandPending || (mode !== 'ready' && mode !== 'error')) return;
    closeDependencyPreview();
    clearProblem();
    setMode('ready');
    updateEditor();
    if (!includeView.checked) return;
    if (editorLanguage === 'typescript') {
      try {
        const view = LabQuickJS.typescriptDependencyView(invisibleCode(), editor.value, typedSources);
        showDependencyPreview(view.source);
      } catch (error) {
        showProblem(error.message, false);
      }
      return;
    }
    const input = browserCppInput();
    if (!input) return;

    const request = {};
    dependencyPreviewRequest = request;
    const preparation = prepareCpp(input);
    status.textContent = t.loadingDependencies;
    try {
      const { debugSource } = await preparation.promise;
      if (dependencyPreviewRequest !== request || commandPending || !matchesCppPreparation(input)) return;
      showDependencyPreview(debugSource.source);
    } catch (error) {
      if (dependencyPreviewRequest === request && !commandPending && matchesCppPreparation(input)) {
        showProblem(error.message, false);
      }
    } finally {
      if (dependencyPreviewRequest === request) dependencyPreviewRequest = undefined;
    }
  }

  if (embeddedInBook) document.addEventListener('eop-navigation', scheduleCppCompilation);
  window.addEventListener('pagehide', cancelCppPreparation);
  window.addEventListener('pageshow', scheduleCppCompilation);
  document.addEventListener('visibilitychange', scheduleCppCompilation);

  async function closeSession() {
    if (!quickSession) return;
    var session = quickSession;
    quickSession = null;
    await session.close();
  }
  async function runCommand(command, focusStep = false) {
    if (commandPending) return;
    commandPending = true;
    updateImplementationSwitch();
    updateIncludeView();
    testInput.disabled = true;
    clearProblem();
    try {
      if (command === 'edit') {
        closeDependencyPreview();
        if (cppPilot && mode === 'ready') {
          setMode('ready');
          updateEditor();
          editor.focus();
          return;
        }
        if (mode === 'reference') {
          var editUrl = new URL(location.href);
          editUrl.searchParams.delete('function');
          editUrl.searchParams.delete('snippet');
          editUrl.searchParams.set('code', editor.value);
          if (editorLanguage === 'typescript') editUrl.searchParams.set('lang', 'ts');
          else editUrl.searchParams.delete('lang');
          location.href = editUrl.href;
          return;
        }
        await closeSession();
        editButton();
        resetStatus();
        setMode('ready');
        editor.focus();
      } else if (command === 'start' || command === 'restart') {
        if (!ready || !editor.value.trim()) return;
        dependencyPreviewRequest = undefined;
        clearTimeout(cppCompileTimer);
        document.body.dataset.startingSession = 'true';
        editor.readOnly = true;
        if (editorLanguage === 'typescript' && declarations) {
          status.textContent = es ? 'Comprobando tipos…' : 'Checking types…';
          var diagnostics = await checkEditorTypes();
          if (diagnostics.length) {
            var diagnostic = diagnostics.find(function (item) { return item.line; }) || diagnostics[0];
            var sourceLocation = diagnostic.line ? diagnostic.line + ':' + diagnostic.column + ' · ' : '';
            closeDependencyPreview();
            if (!editor.getClientRects().length) editButton();
            showProblem(
              (es ? 'Error de tipos ' : 'Type error ') +
                'TS' + diagnostic.code + ' · ' + sourceLocation + diagnostic.message,
              false,
            );
            editor.focus();
            if (diagnostic.start !== undefined) {
              editor.setSelectionRange(diagnostic.start, diagnostic.start + (diagnostic.length || 1));
            }
            return;
          }
        }
        resizeCanvas();
        await closeSession();
        var initialize = function (adapter) {
          myInterpreter = adapter;
          initFunctions(adapter);
        };
        if (cppPilot) {
          if (!LabCppPilot.supported()) {
            showProblem(
              es
                ? 'Este piloto requiere soporte de WebAssembly JSPI. Probá con Chrome o Firefox.'
                : 'This pilot requires WebAssembly JSPI. Try Chrome or Firefox.',
              false,
            );
            return;
          }
          var input = browserCppInput();
          if (input) {
            var preparation = prepareCpp(input);
            if (!preparation.complete) status.textContent = preparation.compiling ? t.compilingCpp : t.preparingCpp;
            if (!dependencyPreview && !editor.getClientRects().length) editButton();
            var program;
            try {
              program = await preparation.promise;
            } catch (error) {
              cancelCppPreparation();
              throw error;
            }
            quickSession = await LabCppPilot.createBrowserSession(
              program, initialize, drawLabScope, cppBrowserWorker, es,
            );
          } else {
            quickSession = await LabCppPilot.createSession(currentExample, initialize, drawLabScope, es);
          }
        } else {
          var prefix = invisibleCode();
          var dependencies = editorLanguage === 'typescript' && includeView.checked
            ? LabQuickJS.typescriptDependencyView(prefix, editor.value, typedSources) : undefined;
          quickSession = await LabQuickJS.createSession(
            prefix + editor.value, prefix.length, initialize, drawLabScope, editorLanguage, dependencies,
          );
        }
        closeDependencyPreview();
        startButton(function () {
          return myInterpreter;
        }, quickSession.source, editorLanguage);
        two.update();
        fitCanvas();
        if (byId('hg-right-y').querySelector('[data-output-kind="error"]')) {
          showProblem(
            byId('hg-right-y').querySelector('[data-output-kind="error"]').textContent,
            false,
          );
        } else {
          setMode('executing');
          if (focusStep) byId('stepButton').focus({ preventScroll: true });
        }
      } else if (command === 'step' && mode === 'executing') {
        if (cppPilot) byId('stepButton').setAttribute('aria-busy', 'true');
        var event = await quickSession.next();
        if (prevNode && prevNode.type === 'VariableDeclaration' && log_stats_enabled) {
          var init = prevNode.declarations[0].init;
          if (init && init.callee && init.callee.name === 'source') {
            ++stats_assigments;
            updateStatus();
          }
        }
        prevNode = event.point || null;
        var code = quickSession.source ?? editor.value;
        var contractError = event.error?.name === 'LabContractError';
        if (event.done) {
          disable(true);
          if (contractError && event.point) {
            renderLabCode(code, editorLanguage, event.point);
          } else if (!contractError) renderLabCode(code, editorLanguage);
          if (event.error && !contractError) showError(event.error.message || String(event.error));
        } else {
          var offset = cppPilot || quickSession.source ? 0 : invisibleCode().length;
          renderLabCode(code, editorLanguage, {
            start: event.point.start - offset,
            end: event.point.end - offset,
          });
        }
        if (contractError) {
          showProblem(event.error.message, false);
        } else if (byId('hg-right-y').querySelector('[data-output-kind="error"]')) {
          showProblem(
            byId('hg-right-y').querySelector('[data-output-kind="error"]').textContent,
            false,
          );
        } else setMode(byId('stepButton').disabled ? 'finished' : 'executing');
        var marker = byId('codeHighlight').querySelector('mark');
        if (marker) {
          var pre = byId('codeHighlightPre');
          var top = marker.getBoundingClientRect().top - pre.getBoundingClientRect().top;
          if (top < 20 || top > pre.clientHeight - 45) pre.scrollTop += top - pre.clientHeight / 2;
        }
      }
    } catch (error) {
      showError(error.message || String(error));
      showProblem(error.message || String(error), false);
    } finally {
      delete document.body.dataset.startingSession;
      if (cppPilot) byId('stepButton').removeAttribute('aria-busy');
      editor.readOnly = false;
      commandPending = false;
      testInput.disabled = mode !== 'ready';
      updateImplementationSwitch();
      updateIncludeView();
      if (command === 'edit') scheduleCppCompilation();
    }
    syncEmptyStates();
    updateEditor();
    translateMetrics();
  }

  var metricNames = es
    ? {
        'Iterator displacements': 'Desplazamientos',
        'Iterator comparisons': 'Comparaciones',
        'Iterator other ops.': 'Otras op. de iterador',
        'Pred/Rel applications': 'Predicados / relaciones',
        'Op. calls': 'Llamadas a operaciones',
        Swaps: 'Intercambios',
        Assignments: 'Asignaciones',
        Moves: 'Movimientos',
        'Distance Rel': 'Distancia: relaciones',
        'Distance Moves': 'Distancia: movimientos',
      }
    : {};
  function translateMetrics() {
    byId('hg-right-x-b')
      .querySelectorAll('p')
      .forEach(function (row) {
        var label = row.querySelector('b');
        if (!label) return;
        var key = label.textContent.replace(/:\s*$/, '');
        var number = row.textContent.slice(label.textContent.length).replace(/^:\s*/, '');
        label.textContent = metricNames[key] || key;
        var value = document.createElement('span');
        value.textContent = number;
        row.removeAttribute('id');
        row.replaceChildren(label, value);
      });
  }

  ['start', 'step', 'restart', 'edit'].forEach(function (action) {
    byId(action + 'Button').addEventListener('click', function (event) {
      runCommand(action, event.detail === 0);
    });
  });
  editor.addEventListener('input', function (event) {
    if (dependencyPreviewRequest) {
      closeDependencyPreview();
      setMode('ready');
    }
    sourceDirty = true;
    if (!cppPilot) setCurrentAlgorithm('');
    updateEditor();
    updateIncludeView();
    if (composingSource || event.isComposing) cancelCppPreparation();
    else scheduleCppCompilation();
  });
  editor.addEventListener('compositionstart', function () {
    composingSource = true;
    cancelCppPreparation();
  });
  editor.addEventListener('compositionend', function () {
    composingSource = false;
    scheduleCppCompilation();
  });
  includeView.addEventListener('change', toggleDependencyPreview);
  editor.addEventListener('paste', function (event) {
    if (!cppPilot || editor.readOnly || !event.clipboardData) return;
    var pasted = event.clipboardData.getData('text/plain');
    var source;
    try { source = LabCppPilot.splitCppSource(pasted).source; } catch { return; }
    if (source === pasted) return;
    event.preventDefault();
    editor.setRangeText(source, editor.selectionStart, editor.selectionEnd, 'end');
    editor.dispatchEvent(new InputEvent('input', { bubbles: true }));
  });
  editor.addEventListener('keydown', function (event) {
    if (event.key === 'Tab' && !event.shiftKey && !editor.readOnly) {
      event.preventDefault();
      editor.setRangeText('    ', editor.selectionStart, editor.selectionEnd, 'end');
      editor.dispatchEvent(new InputEvent('input', { bubbles: true }));
    }
  });
  ['keyup', 'click', 'select'].forEach(function (name) {
    editor.addEventListener(name, updateEditor);
  });
  var functionHelp = {
    Iterator: ['Concept que requiere comparar posiciones y actualizar un iterador con successor.', 'Concept requiring position comparison and iterator assignment from successor.'],
    Readable: ['Concept que requiere leer el valor de una posición con source.', 'Concept requiring the value at a position to be readable with source.'],
    EqualityComparable: ['Concept que requiere que == y != produzcan resultados comprobables como condiciones.', 'Concept requiring == and != to yield results usable as conditions.'],
    Regular: ['Concept de EoP para tipos con construcción por defecto, copia, asignación, destrucción e igualdad de valores.', 'EoP concept for types with default construction, copying, assignment, destruction, and value equality.'],
    ValueType: ['ValueType<I> obtiene el tipo del valor leído a través de I.', 'ValueType<I> extracts the type read through I.'],
    readable_bounded_range: ['Comprueba que los extremos pertenezcan a la misma secuencia y delimiten un rango válido [f, l). Admite un rango vacío.', 'Checks that both iterators belong to the same sequence and delimit a valid [f, l) range. An empty range is valid.'],
    UnaryProcedure: ['Concept que comprueba que el procedimiento se pueda llamar con un valor del tipo indicado.', 'Concept requiring a procedure callable with a value of the given type.'],
    CountedSearchResult: ['Devuelve la posición encontrada y la cantidad restante del rango, incluida la posición encontrada. Si no hay coincidencias, devuelve el fin del rango con cero restantes.', 'Returns the matching position and the remaining count, including the match. If there is no match, it returns the counted range end with zero remaining.'],
    DistanceType: ['Tipo que representa la distancia entre iteradores.', 'Represents the distance type of an iterator.'],
    readable_counted_range: ['Comprueba que se puedan leer n valores consecutivos a partir de f. Admite n igual a cero.', 'Checks that n consecutive values can be read starting at f. Accepts a count of zero.'],
    all_of: ['Comprueba que el predicado se cumpla para todos los valores de [f, l).', 'Checks that every value in [f, l) satisfies the predicate.'],
    Iter: ['Iter<T> representa una posición en una secuencia de elementos T. El iterador de fin delimita el rango y no se puede leer.', 'Iter<T> represents a position in a sequence of T values. The end iterator delimits the range and cannot be read.'],
    Seq: ['Seq<T> es una secuencia visualizable de elementos T.', 'Seq<T> is a visualizable sequence of T values.'],
    ForwardIterator: ['Iterador que avanza y permite recorrer de nuevo el mismo rango.', 'An iterator that advances and supports repeated traversal of the same range.'],
    BidirectionalIterator: ['Iterador que puede avanzar y retroceder.', 'An iterator that can move forward and backward.'],
    MutableForwardIterator: ['Iterador de avance multipasada que permite escribir en su posición.', 'A multipass forward iterator that allows writes at its position.'],
    ForwardLinker: ['Conjunto de operaciones para leer el valor de un nodo, obtener su sucesor y cambiar ese enlace.', 'Operations that read a node value, get its successor, and change that link.'],
    PartitionBlock: ['Par de iteradores con el punto de partición y el fin de un bloque ya particionado.', 'A pair of iterators holding the partition point and end of a partitioned block.'],
    disjoint_counted_ranges: ['Dentro de un contrato, comprueba que dos rangos contados no se solapen.', 'Inside a contract, checks that two counted ranges do not overlap.'],
    stable_partition_snapshot: ['Guarda el orden esperado de los dos grupos sin modificar el rango.', 'Captures the expected order of both groups without changing the range.'],
    range_matches_snapshot: ['Comprueba que el rango tenga los mismos valores y el mismo orden que la copia guardada.', 'Checks that a range has the same values in the same order as the snapshot.'],
    partition_buffered_block: ['Particiona un bloque de forma estable usando un búfer y devuelve el punto de partición.', 'Stably partitions a block using a buffer and returns its partition point.'],
    combine_partition_blocks: ['Combina dos bloques adyacentes ya particionados mediante una rotación que conserva el orden de cada grupo.', 'Combines two adjacent partitioned blocks by rotating while preserving each group’s order.'],
    MutableRandomAccessIterator: ['Iterador escribible que permite acceder a posiciones por desplazamiento en tiempo constante.', 'A writable iterator that supports constant-time access by offset.'],
    range_snapshot: ['Copia los valores de un rango para que un contrato pueda verificar el resultado de una modificación.', 'Copies the values of a range so that a contract can verify the result of a mutation.'],
    MutableBidirectionalIterator: ['Iterador bidireccional que permite escribir en su posición.', 'A bidirectional iterator that allows writes at its position.'],
    ValueOf: ['ValueOf<I> obtiene el tipo de elemento del iterador I.', 'ValueOf<I> extracts the element type of iterator I.'],
    Predicate: ['Función que recibe un elemento y devuelve true o false.', 'A function that takes an element and returns true or false.'],
    Relation: ['Función que compara dos elementos y devuelve true o false.', 'A function that compares two elements and returns true or false.'],
    CancellableMonoid: ['Monoide ordenado con cero y resta definida cuando el primer operando no es menor que el segundo.', 'An ordered monoid with zero and subtraction defined when the first operand is no smaller than the second.'],
    ArchimedeanMonoid: ['Monoide ordenado y cancelativo en el que los múltiplos de un valor positivo superan cualquier otro valor.', 'An ordered cancellative monoid in which multiples of a positive value eventually exceed any other value.'],
    HalvableMonoid: ['Monoide arquimediano que también permite dividir por dos los valores duplicados.', 'An Archimedean monoid that can also halve doubled values.'],
    integer_monoid: ['Usa enteros seguros para ejemplificar el monoide arquimediano y sus operaciones.', 'Uses safe integers to illustrate the Archimedean monoid and its operations.'],
    monoid_equal: ['Comprueba equivalencia usando el orden del monoide.', 'Checks equivalence using the monoid ordering.'],
    monoid_largest_doubling: ['Devuelve el mayor múltiplo por potencia de dos del divisor que cabe en el dividendo.', 'Returns the largest power-of-two multiple of the divisor that fits in the dividend.'],
    division_matches: ['Comprueba que el cociente y el resto reconstruyan el dividendo.', 'Checks that the quotient and remainder reconstruct the dividend.'],
    gcd_matches: ['Verifica el MCD con una iteración euclidiana independiente.', 'Checks the GCD using an independent Euclidean iteration.'],
    Semiring: ['Semianillo que aporta cero, uno, suma, producto e igualdad para el tipo de los coeficientes.', 'A semiring supplies zero, one, addition, multiplication and equality for the coefficient type.'],
    Operation: ['Operación binaria que combina dos valores del mismo tipo y devuelve otro de ese tipo.', 'A binary operation combining two values of the same type and returning a value of that type.'],
    equal: ['Comprueba si dos iteradores del mismo rango están en la misma posición.', 'Checks whether two iterators in the same range are at the same position.'],
    sink: ['Escribe un valor en la posición del iterador. La posición debe ser válida para escritura.', 'Writes a value at the iterator position. The position must be writable.'],
    successor: ['Devuelve el iterador que está n posiciones más adelante. Por defecto avanza una posición.', 'Returns the iterator n positions ahead. Advances one position by default.'],
    predecessor: ['Devuelve el iterador que está n posiciones más atrás. Por defecto retrocede una posición.', 'Returns the iterator n positions back. Moves back one position by default.'],
    distance: ['distance(f, l) mide la distancia entre iteradores de una misma secuencia. En C++, distance(x, y, f) cuenta las aplicaciones de f necesarias para llegar de x a y.', 'distance(f, l) measures the distance between iterators in the same sequence. In C++, distance(x, y, f) counts the applications of f needed to get from x to y.'],
    exchange_values: ['Intercambia los valores en las dos posiciones indicadas.', 'Swaps the values at the two iterator positions.'],
    array_ascending: ['Crea un arreglo de n enteros consecutivos en orden ascendente. Por defecto genera 10 valores a partir de 0.', 'Creates an array of n consecutive integers in increasing order. Defaults to 10 values starting at 0.'],
    array_descending: ['Crea un arreglo de n enteros consecutivos en orden descendente. Por defecto genera 10 valores a partir de n − 1.', 'Creates an array of n consecutive integers in decreasing order. Defaults to 10 values starting at n − 1.'],
    array_from: ['Convierte una cadena en un arreglo de unidades UTF-16.', 'Converts a string into an array of UTF-16 code units.'],
    even: ['Comprueba si un entero es par y registra la evaluación del predicado.', 'Checks whether an integer is even and records the predicate evaluation.'],
    odd: ['Comprueba si un entero es impar y registra la evaluación del predicado.', 'Checks whether an integer is odd and records the predicate evaluation.'],
    rotate_forward_range: ['Rota dos subrangos adyacentes y devuelve la nueva posición del primer elemento.', 'Rotates two adjacent subranges and returns the new position of the first element.'],
    is_sorted_range: ['Comprueba que ningún elemento sea menor que el que lo precede.', 'Checks that no element is less than its predecessor.'],
    stable_sort_snapshot: ['Dentro de un contrato, calcula el orden estable esperado sin modificar el rango.', 'Inside a contract, computes the expected stable order without modifying the range.'],
    SelectionEntry: ['Par con un valor y su índice original. El índice desempata entre claves equivalentes.', 'A pair containing a value and its original index. The index breaks ties between equivalent keys.'],
    selection_before: ['Compara dos entradas usando la clave y, si hay empate, el orden original.', 'Compares two entries by key and breaks ties by original position.'],
    selection_rank: ['Obtiene el valor de referencia para el rango estable pedido, dentro de un contrato.', 'Computes the reference entry for the requested stable rank inside a contract.'],
    valid_selection_indices: ['Comprueba que los índices originales sean enteros no negativos y distintos.', 'Checks that the original indices are distinct nonnegative integers.'],
    Transformation: ['Función que lleva un estado a otro del mismo tipo.', 'A function that maps a state to another state of the same type.'],
    OrbitDistance: ['Entero sin signo que cuenta aplicaciones de una transformación.', 'An unsigned integer that counts applications of a transformation.'],
    OrbitStructure: ['Tupla con la distancia a la conexión, la longitud del ciclo menos uno y el punto de conexión. Para una órbita terminal, el segundo campo es cero.', 'Tuple with the distance to the connection, the cycle length minus one and the connection point. For a terminating orbit the second field is zero.'],
    orbit_distance: ['Cuenta los pasos hasta un estado alcanzable desde el estado inicial.', 'Counts the steps from the starting state to a reachable state.'],
    orbit_reference: ['Verifica el punto de colisión y la entrada del ciclo recorriendo la órbita dentro de un contrato.', 'Checks the collision point and cycle entry by tracing the orbit inside a contract.'],
    convergence_reference: ['Comprueba si dos recorridos convergen al avanzar al mismo ritmo.', 'Checks whether two traversals meet when advanced at the same speed.'],
    fibonacci_matches: ['Verifica un número de Fibonacci con aritmética entera exacta dentro de un contrato.', 'Checks a Fibonacci number using exact integer arithmetic inside a contract.'],
    is_bounded_range: ['Dentro de un contrato, comprueba que ambos iteradores delimiten un rango válido en la misma secuencia.', 'Inside a contract, checks that both iterators delimit a valid range in the same sequence.'],
    range_value_counts: ['Cuenta cuántas veces aparece cada valor del rango. Sirve para guardar el estado inicial en un contrato.', 'Counts occurrences of each value in the range for use as a contract snapshot.'],
    has_range_value_counts: ['Comprueba que el rango conserve todos los valores y sus repeticiones.', 'Checks that the range retains all values and their multiplicities.'],
    pre: ['Precondición. Indica qué debe cumplirse antes de ejecutar el algoritmo.', 'Precondition. Specifies what must hold before the algorithm runs.'],
    post: ['Poscondición. Indica qué debe cumplirse al terminar el algoritmo.', 'Postcondition. Specifies what must hold when the algorithm returns.'],
    is_partitioned_n: ['Comprueba que el predicado sea falso al principio y verdadero después del límite.', 'Checks that the predicate is false before the boundary and true afterward.'],
    is_partition_point_n: ['Comprueba que el iterador marque el límite entre los dos grupos.', 'Checks that the iterator marks the boundary between the two groups.'],
    sqrt: ['Devuelve la raíz cuadrada. Para un número negativo, devuelve NaN.', 'Returns the square root. For a negative number, returns NaN.'],
    digitSum: ['Suma los dígitos decimales de un entero seguro. Ignora el signo.', 'Adds the decimal digits of a safe integer, ignoring its sign.'],
    lower_bound_n: ['Devuelve la primera posición cuyo elemento no es menor que el valor buscado, según la relación dada.', 'Returns the first position whose element is not less than the search value under the given relation.'],
    upper_bound_n: ['Devuelve la primera posición cuyo elemento es mayor que el valor buscado, según la relación dada.', 'Returns the first position whose element is greater than the search value under the given relation.'],
    partition_point_n: ['Busca el límite entre los elementos que cumplen el predicado y los que no.', 'Finds the boundary between elements that satisfy the predicate and those that do not.'],
    relation: ['Registra una relación binaria para contar y mostrar sus evaluaciones.', 'Registers a binary relation so the lab can count and display its calls.'],
    predicate: ['Registra un predicado para contar y mostrar sus evaluaciones.', 'Registers a predicate so the lab can count and display its calls.'],
    hasLowerDigitSum: ['Indica si el primer entero tiene una suma de dígitos menor que la del segundo.', 'Checks whether the first integer has a smaller digit sum than the second.'],
    sequence: ['Crea una secuencia para el visualizador. Si omitís el nombre, usa el de la variable.', 'Creates a sequence for the visualizer. If omitted, the name comes from the variable.'],
    rng: ['Devuelve el inicio y el fin de la secuencia como una tupla [f, l]. El fin queda excluido del rango.', 'Returns the start and end of the sequence as a tuple [f, l]. The end is excluded from the range.'],
    begin: ['Devuelve el iterador al comienzo de la secuencia.', 'Returns the iterator at the start of the sequence.'],
    end: ['Devuelve el iterador que marca el final de la secuencia.', 'Returns the iterator marking the end of the sequence.'],
    size: ['Devuelve la cantidad de elementos de la secuencia.', 'Returns the number of elements in the sequence.'],
    source: ['Lee el elemento en la posición del iterador.', 'Reads the element at the iterator position.'],
    print: ['Muestra un valor en la salida del laboratorio.', 'Displays a value in the lab output.'],
  };
  functionHelp.seq = functionHelp.sequence;
  var cppFunctionHelp = {
    half_nonnegative: [
      'Devuelve la mitad entera de un valor no negativo.',
      'Returns the integer half of a nonnegative value.',
      'half_nonnegative(n) = ⌊n / 2⌋',
    ],
    binary_scale_up_nonnegative: [
      'Desplaza n a la izquierda d bits. El resultado debe caber en el tipo de n.',
      'Shifts n left by d bits. The result must fit in the type of n.',
      'binary_scale_up_nonnegative(n, d) = n · 2ᵈ',
    ],
    twice: [
      'Suma un valor consigo mismo y devuelve el resultado en el tipo de entrada.',
      'Adds a value to itself and returns the result in the input type.',
      'twice(x) = x + x',
    ],
    quotient_remainder_nonnegative: [
      'Devuelve el cociente q y el resto r para a ≥ 0 y b > 0. Se cumple a = b·q + r y 0 ≤ r < b. Duplica el divisor de forma recursiva.',
      'Returns quotient q and remainder r for a ≥ 0 and b > 0. Then a = b·q + r and 0 ≤ r < b. Doubles the divisor recursively.',
      'quotient_remainder_nonnegative(a, b) → (q, r)',
    ],
    quotient_remainder_nonnegative_iterative: [
      'Devuelve el cociente q y el resto r para a ≥ 0 y b > 0. Se cumple a = b·q + r y 0 ≤ r < b. Recorre los múltiplos del divisor de mayor a menor.',
      'Returns quotient q and remainder r for a ≥ 0 and b > 0. Then a = b·q + r and 0 ≤ r < b. Visits the doubled divisors from largest to smallest.',
      'quotient_remainder_nonnegative_iterative(a, b) → (q, r)',
    ],
  };
  var tooltip = document.createElement('div');
  tooltip.className = 'function-tooltip';
  tooltip.setAttribute('role', 'dialog');
  tooltip.setAttribute('aria-label', es ? 'Documentación del código' : 'Code documentation');
  var helpText = document.createElement('div');
  var helpExample = document.createElement('a');
  helpExample.className = 'function-tooltip-example';
  helpExample.textContent = es ? 'Ver ejemplo →' : 'View example →';
  helpExample.addEventListener('click', function (event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    var name = new URL(helpExample.href).searchParams.get('snippet');
    hideFunctionHelp(false);
    if (sourceDirty && !commandPending) LabCatalog.open();
    chooseAlgorithm(name);
  });
  var closeHelp = document.createElement('button');
  closeHelp.className = 'function-tooltip-close';
  closeHelp.type = 'button';
  closeHelp.textContent = '×';
  closeHelp.setAttribute('aria-label', es ? 'Cerrar documentación' : 'Close documentation');
  tooltip.append(helpText, closeHelp, helpExample);
  tooltip.hidden = true;
  document.body.appendChild(tooltip);
  var measure = document.createElement('canvas').getContext('2d');

  var helpOrigin;
  function hideFunctionHelp(restoreFocus) {
    if (tooltip.hidden) return;
    tooltip.hidden = true;
    if (restoreFocus) helpOrigin.focus({ preventScroll: true });
  }
  closeHelp.addEventListener('click', function () { hideFunctionHelp(true); });
  document.addEventListener('click', function (event) {
    if (!tooltip.contains(event.target)) hideFunctionHelp(false);
  }, true);

  function showFunctionHelp(event) {
    var area = event.currentTarget;
    var style = getComputedStyle(area);
    var rect = area.getBoundingClientRect();
    var x = event.clientX - rect.left - parseFloat(style.paddingLeft) + area.scrollLeft;
    var y = event.clientY - rect.top - parseFloat(style.paddingTop) + area.scrollTop;
    measure.font = style.fontSize + ' ' + style.fontFamily;
    var column = Math.floor(x / measure.measureText('0').width);
    var line = displayedCode().split('\n')[Math.floor(y / parseFloat(style.lineHeight))];
    if (!line || column < 0) return;

    var visual = 0;
    var size = parseInt(style.tabSize, 10) || 4;
    var offset = 0;
    while (offset < line.length && visual <= column) {
      visual += line[offset] === '	' ? size - (visual % size) : 1;
      offset++;
    }
    if (visual <= column) return;
    var token = Array.from(line.matchAll(/[A-Za-z_$][\w$]*/g)).find(function (word) {
      return word.index < offset && offset <= word.index + word[0].length;
    });
    if (!token) return;

    var name = token[0];
    var docs = algorithmDocumentation[name];
    var cppDocs = cppPilot && Object.hasOwn(cppFunctionHelp, name) ? cppFunctionHelp[name] : undefined;
    var description = (cppDocs || docs)?.[es ? 0 : 1] ||
      (Object.hasOwn(functionHelp, name) ? functionHelp[name][es ? 0 : 1] : '');
    var definition = Object.hasOwn(functionSources, name) ? functionSources[name].trim() : '';
    if (!description && !definition) return;

    var signature = cppPilot
      ? cppDocs?.[2] || LabCppPilot.signatureFor(name)
      : docs?.[2] || definition.split('\n')[0].replace(/\s*\{\s*$/, '');
    var references = bookReferences[name] || [];
    helpText.textContent = [signature || name, description, ...references].filter(Boolean).join('\n');
    helpExample.hidden = !exampleNames.includes(name);
    if (helpExample.hidden) helpExample.removeAttribute('href');
    else helpExample.href = exampleUrl(name).href;
    helpOrigin = area;
    tooltip.hidden = false;
    if (!cppPilot || area !== editor) closeHelp.focus({ preventScroll: true });
    tooltip.style.left = Math.max(8, Math.min(event.clientX + 12, innerWidth - tooltip.offsetWidth - 8)) + 'px';
    tooltip.style.top = (event.clientY + tooltip.offsetHeight + 20 < innerHeight
      ? event.clientY + 16
      : Math.max(8, event.clientY - tooltip.offsetHeight - 10)) + 'px';
  }

  [editor, byId('codeHighlightPre')].forEach(function (area) {
    area.addEventListener('click', showFunctionHelp);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') hideFunctionHelp(true);
  });

  [editor, byId('codeHighlightPre')].forEach(function (area) {
    area.addEventListener('scroll', function () {
      byId('lineNumbers').scrollTop = area.scrollTop;
      if (area === editor) syncEditorSyntaxScroll();
    });
  });
  document.addEventListener('keydown', function (event) {
    var editing =
      event.target instanceof HTMLElement &&
      (event.target.matches('textarea,input,select') || event.target.isContentEditable);
    if ((event.ctrlKey || event.metaKey) && (event.key === 'Enter' || event.key === 'F9')) {
      event.preventDefault();
      if (mode === 'ready' || (mode === 'error' && ready)) runCommand('start', true);
      return;
    }
    if (
      !editing &&
      !event.altKey &&
      !event.metaKey &&
      !event.ctrlKey &&
      (event.key === 'ArrowRight' || event.key === 'ArrowDown') &&
      mode === 'executing'
    ) {
      event.preventDefault();
      runCommand('step');
    }
  });
  byId('clearOutput').addEventListener('click', function () {
    byId('hg-right-y').replaceChildren();
    syncEmptyStates();
  });
  byId('copyCode').addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(displayedCode());
      status.textContent = t.copied;
    } catch (error) {
      status.textContent = t.copyFailed;
    }
  });
  byId('copyError').addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(byId('loadErrorMessage').textContent);
      status.textContent = t.errorsCopied;
    } catch (error) {
      status.textContent = t.errorCopyFailed;
    }
  });
  byId('retryLoad').addEventListener('click', loadLibrary);

  function fillExamples() {
    exampleNames = LabLibrary.examples(global_std_code, global_std_code_extra);
    if (!manualCpp) exampleNames = [...new Set([...exampleNames, ...LabCppPilot.draftNames])].sort();
    LabCatalog.setEntries(exampleNames, global_std_code_extra, chooseAlgorithm);
    select.disabled = false;
  }
  function setCurrentAlgorithm(name) {
    currentExample = name;
    select.value = name;
    byId('currentAlgorithm').textContent = name || t.custom;
    if (embeddedInBook) document.body.dataset.currentExample = directDraft ? 'draft:' + name : name || '';
    LabCatalog.setCurrent(name);
    renderBookReferences(name);
    currentInputs = cppPilot ? [] : exampleInputs[name] ?? [];
    currentInput = 0;
    testInput.replaceChildren(...currentInputs.map((input, index) =>
      new Option(es ? input.es : input.en, String(index)),
    ));
    testInput.closest('label').hidden = !currentInputs.length;
    updateImplementationSwitch();
  }
  function updateImplementationSwitch() {
    var available = Boolean(currentExample && (manualCpp
      ? LabCppPilot.sourceFor(currentExample)
      : LabCppPilot.draftNameFor(currentExample)));
    var hasScript = Boolean(currentExample && getSnippet(currentExample));
    implementationSwitch.hidden = !available && !(currentExample && preferredImplementation === 'cpp');
    if (embeddedInBook && document.body.dataset.preferredImplementation !== preferredImplementation) {
      document.body.dataset.preferredImplementation = preferredImplementation;
    }
    for (var button of implementationButtons) {
      var isCpp = button.dataset.implementation === 'cpp';
      if (!isCpp) button.textContent = typedSources[currentExample] ? 'TypeScript' : 'JavaScript';
      button.setAttribute('aria-pressed', String(isCpp === cppPilot));
      button.disabled = commandPending || mode === 'executing' || (isCpp ? !available : !hasScript);
      button.title = isCpp && !available
        ? (es ? 'Versión C++ pendiente' : 'C++ version pending')
        : '';
    }
  }
  implementationSwitch.addEventListener('click', event => {
    var button = event.target.closest('button[data-implementation]');
    if (!button || button.disabled || !currentExample || commandPending) return;
    var focusEditor = event.pointerType !== 'touch' && !matchMedia('(pointer: coarse)').matches;
    if (!focusEditor) editor.blur();
    var implementation = button.dataset.implementation;
    if ((implementation === 'cpp') === cppPilot) return;
    if (sourceDirty) LabCatalog.open();
    chooseAlgorithm(currentExample, false, implementation, focusEditor);
  });
  testInput.addEventListener('change', () => {
    if (commandPending || mode !== 'ready') {
      testInput.value = String(currentInput);
      return;
    }
    var next = Number(testInput.value);
    var lines = editor.value.split('\n');
    var index = lines.indexOf(currentInputs[currentInput].line);
    if (index < 0) {
      testInput.value = String(currentInput);
      return;
    }
    lines[index] = currentInputs[next].line;
    editor.value = lines.join('\n');
    currentInput = next;
    if (dependencyPreview) toggleDependencyPreview();
    else updateEditor();
  });
  select.addEventListener('click', function () {
    LabCatalog.open();
  });
  document.querySelectorAll('a[href="/algorithms-catalog/"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (ready) {
        event.preventDefault();
        LabCatalog.open();
      }
    });
  });
  function exampleUrl(name) {
    var url = new URL(location.href);
    url.searchParams.delete('function');
    url.searchParams.delete('code');
    url.searchParams.delete('pilot');
    url.searchParams.delete('draft');
    url.searchParams.set('snippet', name);
    url.searchParams.set('impl', preferredImplementation);
    if (manualCpp) url.searchParams.set('cpp', 'manual');
    return url;
  }

  async function showExample(name, source, explicitDraft = false) {
    closeDependencyPreview();
    cancelCppPreparation();
    var draftName = !manualCpp && (explicitDraft || preferredImplementation === 'cpp' || !source)
      ? LabCppPilot.draftNameFor(name) : '';
    var draft = draftName ? await LabCppPilot.draftSourceFor(draftName, name) : undefined;
    var cppSource = draft?.source ??
      (manualCpp && preferredImplementation === 'cpp' && LabCppPilot.sourceFor(name));
    if (!cppSource && !source) throw new Error(t.notFound);
    activeDraft = draftName || '';
    directDraft = Boolean(explicitDraft && draftName);
    draftIncludes = draft?.files ?? [];
    includeView.checked = false;
    editor.readOnly = false;
    cppPilot = Boolean(cppSource);
    editorLanguage = cppPilot ? 'cpp' : typedSources[name] ? 'typescript' : 'javascript';
    editor.value = cppSource || source;
    setCurrentAlgorithm(name);
    editButton();
    setMode('ready');
  }

  function positionEditorAtEntry() {
    var offset = cppPilot && !activeDraft ? LabCppPilot.entryOffset(currentExample) : 0;
    var line = editor.value.slice(0, offset).split('\n').length - 1;
    editor.setSelectionRange(offset, offset);
    editor.scrollTop = line * parseFloat(getComputedStyle(editor).lineHeight);
  }

  async function chooseAlgorithm(name, confirmed, implementation = preferredImplementation, focusEditor = true) {
    if (commandPending) return false;
    if (sourceDirty && !confirmed) {
      LabCatalog.confirmReplacement(name, function () {
        return chooseAlgorithm(name, true, implementation, focusEditor);
      });
      return false;
    }
    commandPending = true;
    cancelCppPreparation();
    try {
      await closeSession();
      clearProblem();
      preferredImplementation = implementation;
      if (mode === 'reference') {
        location.href = exampleUrl(name).href;
        return;
      }
      sourceDirty = false;
      await showExample(name, getSnippet(name));
      positionEditorAtEntry();
      resizeCanvas();
      resetStatus();
      syncEmptyStates();
      updateEditor();
      history.replaceState(null, '', exampleUrl(name));
      if (focusEditor) editor.focus();
    } catch (error) {
      showProblem(error.message, false);
      return false;
    } finally {
      commandPending = false;
      updateImplementationSwitch();
      updateIncludeView();
      scheduleCppCompilation();
    }
  }
  function renderReference(name) {
    var container = byId('hg-right-a');
    container.replaceChildren();
    var heading = document.createElement('h3');
    heading.textContent = name;
    container.appendChild(heading);
    var description = document.createElement('p');
    description.textContent = es
      ? 'Definición del algoritmo. Podés copiarla, editarla o abrir su ejemplo de uso.'
      : 'Algorithm definition. Copy it, edit it, or open its usage example.';
    container.appendChild(description);
    var attributes = std_lib_attributes()[name];
    if (attributes) {
      var list = document.createElement('dl');
      list.className = 'reference-attributes';
      Object.keys(attributes).forEach(function (key) {
        var term = document.createElement('dt');
        term.textContent = key;
        var value = document.createElement('dd');
        value.textContent = Array.isArray(attributes[key])
          ? attributes[key].join(' · ')
          : String(attributes[key]);
        list.appendChild(term);
        list.appendChild(value);
      });
      container.appendChild(list);
    }
    if (exampleNames.includes(name)) {
      var link = document.createElement('a');
      link.href = exampleUrl(name).href;
      link.textContent = es ? 'Abrir ejemplo de uso →' : 'Open usage example →';
      container.appendChild(link);
    }
  }

  async function loadLibrary() {
    cancelCppPreparation();
    ready = false;
    clearProblem();
    select.disabled = true;
    setMode('loading');
    try {
      var library = await Promise.all(
        ['algorithms.js', 'algorithms_debug.js', 'algorithms_extra.js'].map(LabLibrary.load),
      );
      global_std_code = library[0];
      global_std_code_debug = library[1];
      global_std_code_extra = library[2];
      snippets = {};
      process_snippets();
      functionSources = Object.assign({}, snippets);
      process_snippets_usage();
      typedSources = LabLibrary.typescriptSources(global_std_code_extra);
      bookReferences = LabLibrary.bookReferences(global_std_code_extra);
      algorithmDocumentation = LabLibrary.documentation(global_std_code_extra);
      exampleInputs = LabLibrary.exampleInputs(global_std_code_extra);
      declarations = LabLibrary.typeDeclarations(global_std_code_extra);
      for (var name of Object.keys(typedSources)) {
        if (!Object.hasOwn(functionSources, name)) {
          delete typedSources[name];
          continue;
        }
        var typed = typedSources[name];
        functionSources[name] = typed.definition;
        snippets[name] = typed.definition + '\n\n' + typed.usage;
      }
      var draft = params.get('draft');
      fillExamples();
      ready = true;
      if (!sourceDirty) {
        if (draft) {
          if (!LabCppPilot.draftNameFor(draft)) {
            showProblem(t.notFound, false);
            return;
          }
          await showExample(draft, getSnippet(draft), true);
        } else if (params.has('code')) {
          editorLanguage = params.get('lang') === 'ts' ? 'typescript' : 'javascript';
          editor.value = params.get('code');
          editButton();
          setMode('ready');
        } else if (params.get('function')) {
          var name = params.get('function');
          var source = functionSources[name];
          if (typeof source !== 'string' || !source) {
            showProblem(t.functionNotFound, false);
            return;
          }
          editorLanguage = typedSources[name] ? 'typescript' : 'javascript';
          editor.value = source;
          showFunction(editorLanguage);
          renderReference(name);
          renderBookReferences(name);
          setMode('reference');
        } else {
          var name = params.get('snippet') || (legacyCppPilot ? 'find_if' : 'find');
          var source = getSnippet(name);
          if (!source && !(manualCpp ? LabCppPilot.sourceFor(name) : LabCppPilot.draftNameFor(name))) {
            editButton();
            showProblem(t.notFound, false);
            return;
          }
          await showExample(name, source);
        }
      } else {
        editButton();
        setMode('ready');
      }
      if (!sourceDirty) {
        positionEditorAtEntry();
      }
      resizeCanvas();
      updateEditor();
      syncEmptyStates();
    } catch (error) {
      console.error(error);
      showProblem(t.loadFailed, true);
    }
  }
  if (params.has('code')) {
    editorLanguage = params.get('lang') === 'ts' ? 'typescript' : 'javascript';
    editor.value = params.get('code');
  }
  updateEditor();
  setMode('loading');
  loadLibrary();
})();
