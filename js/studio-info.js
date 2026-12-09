/* Studio info overlay — ONE reusable component describing every control.
   Owner 2026-10-05: "every box shall have a description of what that button does
   in an overlay popout. our goal is to inform the user." (10th of the Studio UI batch)
   Design: hover/focus/keyboard -> popout; single component, data-driven map, no one-off popups.
   Descriptions below are a DRAFT first pass (seeded from control names + aria-labels) for owner approval. */
(function () {
  "use strict";

  var DESC = {
    projectSearch: "Search your saved projects by name.",
    libraryPanelClose: "Close the media library panel.",
    buyTokensBtn: "Buy more tokens to generate videos and images.",
    menuToggle: "Show or hide the sidebar.",
    searchBtn: "Open search.",
    notifyBtn: "See your notifications.",
    helpBtn: "Open help.",
    newProjectBtn: "Start a new video project.",
    importBtn: "Import a video from your device to edit.",
    saveBtn: "Save your current project.",
    aiPrompt: "Describe the video you want the AI to generate.",
    aiGenerateBtn: "Generate a video from your prompt (costs tokens).",
    aiGenBuyMore: "Buy more tokens to keep generating.",
    publishBtn: "Publish your finished video to your connected platforms.",
    aiMediaMode: "Choose whether you are generating video or an image.",
    aiVideoType: "Pick the style of video to generate.",
    aiModelInfoBtn: "Show details about the selected AI model.",
    aiModel: "Choose which AI model renders your video.",
    aiFrames: "Set how many frames (the length) to render.",
    aiImageStyle: "Pick the visual style for your image.",
    aiImageSize: "Set the image dimensions.",
    aiImageResolution: "Set the image resolution.",
    aiImageBtn: "Generate an image from your prompt.",
    aiGenStopBtn: "Stop the current generation.",
    musicLibQuery: "Search the music library.",
    musicLibGo: "Run the music search.",
    musicLibClose: "Close the music library.",
    addTextBtn: "Add text on top of your video.",
    textOverlayType: "Choose the text style (for example, a caption).",
    textOverlayInput: "Type the text to put on the video.",
    textOverlayPosition: "Choose where the text sits on the frame.",
    textOverlaySize: "Set the text size.",
    textOverlayColor: "Pick the text colour.",
    textOverlayFont: "Choose the text font.",
    playBtn: "Play the preview.",
    timelineScrub: "Drag to move through the video timeline.",
    backBtn: "Rewind.",
    togglePlayBtn: "Play or pause.",
    fwdBtn: "Fast-forward.",
    muteBtn: "Mute or unmute the audio.",
    volumeSlider: "Set the playback volume.",
    expandBtn: "View fullscreen.",
    addToTimelineBtn: "Add the selected clip to the timeline.",
    saveDraftBtn: "Save this video as a draft.",
    exportBtn: "Export your finished video.",
    historyBackBtn: "Undo the last edit.",
    historyFwdBtn: "Redo the last undone edit.",
    previewMenuBtn: "More options for this clip.",
    previewRenameBtn: "Rename this clip.",
    chatSend: "Send your message to the studio assistant.",
    chatClose: "Dismiss the studio assistant.",
    chatInput: "Ask the studio assistant for help.",
    galleryOptout: "Keep your video out of NIBVOK galleries (adds 20% to the upload).",
    youtubeConnectBtn: "Connect your YouTube account.",
    playFromCursorBtn: "Play from where the playhead is now.",
    zoomOutBtn: "Zoom out the timeline.",
    zoomInBtn: "Zoom in the timeline.",
    draftModalClose: "Close this window.",
    draftBoxClose: "Close this draft.",
    draftBoxOpen: "Open this draft.",
    draftBoxDownload: "Download this draft.",
    draftBoxDelete: "Delete this draft.",
    videoLibrarySearch: "Search your video gallery.",
    photoLibrarySearch: "Search the photo library.",
    viewAllProjects: "See all your projects.",
    galleryBackBtn: "Go back.",
    studioGallerySearch: "Search stock media.",
    studioLoadMore: "Load more stock media.",
    modelOverlayClose: "Close the model details.",
    promptOverlayClose: "Close the prompt editor.",
    promptOverlayInput: "Write or edit your generation prompt.",
    promptOverlayCancel: "Cancel and close without saving.",
    promptOverlaySave: "Save your prompt.",
    nameClipClose: "Close.",
    nameClipInput: "Give this clip a name.",
    nameClipSkip: "Skip naming this clip.",
    nameClipSave: "Save the clip name.",
    audioFileInput: "Import an audio file.",
    videoFileInput: "Import a video file to edit."
  };

  var CSS =
    ".info-popout{position:fixed;z-index:99999;max-width:320px;padding:9px 12px;border-radius:10px;" +
    "background:#141a24;color:#eef2f8;font:13px/1.45 Inter,system-ui,Arial;box-shadow:0 8px 28px rgba(0,0,0,.45);" +
    "border:1px solid rgba(255,255,255,.10);pointer-events:none;opacity:0;transform:translateY(-2px);" +
    "transition:opacity .10s ease,transform .10s ease}" +
    ".info-popout.show{opacity:1;transform:translateY(0)}" +
    ".info-wired{outline:none}" +
    ".info-wired:focus-visible{box-shadow:0 0 0 2px #3034F4}";

  var pop = null, popFor = null;

  function ensure() {
    if (pop) return pop;
    var st = document.createElement("style");
    st.textContent = CSS;
    document.head.appendChild(st);
    pop = document.createElement("div");
    pop.className = "info-popout";
    pop.setAttribute("role", "tooltip");
    pop.setAttribute("aria-live", "polite");
    document.body.appendChild(pop);
    return pop;
  }

  function show(el) {
    var id = el.id;
    if (!id || !DESC[id]) return;
    var p = ensure();
    p.textContent = DESC[id];
    p.style.display = "block";
    p.style.visibility = "hidden";
    var r = el.getBoundingClientRect();
    var pw = p.offsetWidth, ph = p.offsetHeight;
    var left = r.left + r.width / 2 - pw / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
    var top = r.bottom + 8;
    if (top + ph > window.innerHeight - 8) top = r.top - ph - 8;
    p.style.left = left + "px";
    p.style.top = Math.max(8, top) + "px";
    p.style.visibility = "visible";
    p.classList.add("show");
    popFor = el;
  }

  function hide() {
    if (pop) { pop.classList.remove("show"); pop.style.display = "none"; }
    popFor = null;
  }

  function wire(root) {
    var els = (root || document).querySelectorAll("[id]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!DESC[el.id] || el.dataset.infoWired) continue;
      el.dataset.infoWired = "1";
      el.classList.add("info-wired");
      el.addEventListener("mouseenter", function (e) { show(e.currentTarget); });
      el.addEventListener("mouseleave", hide);
      el.addEventListener("focus", function (e) { show(e.currentTarget); });
      el.addEventListener("blur", hide);
      el.addEventListener("keydown", function (e) { if (e.key === "Escape") hide(); });
      var d = document.createElement("span");
      d.id = el.id + "-info";
      d.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)";
      d.textContent = DESC[el.id];
      document.body.appendChild(d);
      el.setAttribute("aria-describedby", d.id);
    }
  }

  window.StudioInfoOverlay = { wire: wire, show: show, hide: hide, desc: DESC };
  if (document.readyState !== "loading") wire();
  else document.addEventListener("DOMContentLoaded", function () { wire(); });
})();
