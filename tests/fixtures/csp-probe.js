try { window.eval('1+1'); document.body.dataset.evalProbe='allowed'; } catch(e) { document.body.dataset.evalProbe=e.name; }
