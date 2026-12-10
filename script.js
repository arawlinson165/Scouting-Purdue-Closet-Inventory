/* =========================================================
   TROOP CLOSET INVENTORY - EDITING BUTTONS
   This file adds Edit / Save / Reset buttons to every box page.
   You don't need to change it. A box page just needs:
     1. a <div class="contents"> ... </div> holding the list
     2. <script src="script.js"></script> at the bottom
   (template.html already has both.)

   IMPORTANT: Saved edits live in THIS browser on THIS device only.
   To make an edit permanent for everyone, click "Copy HTML",
   paste it into the box's .html file in VSCode (replacing what is
   inside <div class="contents">), and push to GitHub.
   ========================================================= */

(function () {
  var box = document.querySelector('.contents');
  if (!box) return;   // not a box page (like index.html), do nothing

  // Each page saves under its own file name, e.g. "closet-tents.html"
  var key = 'closet-' + location.pathname.split('/').pop();
  var original = box.innerHTML;   // the version written in the .html file

  // ---- tiny helpers for saving (wrapped so private browsing can't crash it) ----
  function getSaved() {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function setSaved(html) {
    try { localStorage.setItem(key, html); } catch (e) { alert('Could not save in this browser.'); }
  }
  function clearSaved() {
    try { localStorage.removeItem(key); } catch (e) {}
  }

  // ---- build the toolbar and status line above the list ----
  var bar = document.createElement('div');
  bar.className = 'toolbar';
  var status = document.createElement('p');
  status.className = 'status';
  box.parentNode.insertBefore(bar, box);
  box.parentNode.insertBefore(status, box);

  function addButton(label, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', onClick);
    bar.appendChild(b);
  }

  // Draw the buttons for either normal mode or edit mode
  function showButtons(editing, before) {
    bar.innerHTML = '';
    if (editing) {
      status.textContent = 'Editing: click in the list and type. Enter makes a new bullet.';
      addButton('Indent →', function () { document.execCommand('indent'); });
      addButton('← Outdent', function () { document.execCommand('outdent'); });
      addButton('Save', function () {
        box.contentEditable = 'false';
        box.classList.remove('editing');
        setSaved(box.innerHTML);
        showButtons(false);
      });
      addButton('Cancel', function () {
        box.contentEditable = 'false';
        box.classList.remove('editing');
        box.innerHTML = before;
        showButtons(false);
      });
    } else {
      var hasSaved = getSaved() !== null;
      status.textContent = hasSaved
        ? 'Showing your edited version (saved in this browser only).'
        : '';
      addButton('Edit', function () {
        var snapshot = box.innerHTML;   // so Cancel can undo
        box.contentEditable = 'true';
        box.classList.add('editing');
        box.focus();
        showButtons(true, snapshot);
      });
      addButton('Copy HTML', function () {
        var html = box.innerHTML;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(html).then(
            function () { alert('Copied! Paste it inside <div class="contents"> in this page\'s .html file.'); },
            function () { window.prompt('Copy this (Ctrl+C):', html); }
          );
        } else {
          window.prompt('Copy this (Ctrl+C):', html);
        }
      });
      if (hasSaved) {
        addButton('Reset to file version', function () {
          if (!confirm('Throw away your edits and go back to what is in the .html file?')) return;
          clearSaved();
          box.innerHTML = original;
          showButtons(false);
        });
      }
    }
  }

  // Paste as plain text only, so pasting doesn't bring in weird formatting
  box.addEventListener('paste', function (e) {
    if (!box.isContentEditable) return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, text);
  });

  // On page load: show saved edits if there are any
  var saved = getSaved();
  if (saved !== null) box.innerHTML = saved;
  showButtons(false);
})();
