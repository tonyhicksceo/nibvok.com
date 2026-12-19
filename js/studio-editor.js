/**
 * NIBVOK Studio video editor – talks to /api/video/*
 */
const VIDEO_API = (window.NIBVOK_API_BASE || window.location.origin) + '/api/video';
let currentProjectId = null;

async function videoRequest(path, body) {
    const response = await fetch(`${VIDEO_API}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || data.error || 'Video request failed');
    }
    return data;
}

async function createEditorProject(name) {
    const data = await videoRequest('/project', { name: name || 'Untitled' });
    currentProjectId = data.project_id;
    return data;
}

async function addEditorClip(clip) {
    if (!currentProjectId) await createEditorProject('Studio project');
    return videoRequest(`/project/${currentProjectId}/clip`, { ...clip, project_id: currentProjectId });
}

async function splitClip(clipId, timestamp) {
    return videoRequest('/split', { project_id: currentProjectId, clip_id: clipId, timestamp });
}

async function trimClip(clipId, startTime, endTime) {
    return videoRequest('/trim', {
        project_id: currentProjectId,
        clip_id: clipId,
        start_time: startTime,
        end_time: endTime,
    });
}

async function deleteClip(clipId) {
    return videoRequest('/delete', { project_id: currentProjectId, clip_id: clipId });
}

async function undoEdit() {
    return videoRequest(`/undo/${currentProjectId}`, { project_id: currentProjectId });
}

async function addAudioTrack(audioPath) {
    return videoRequest('/audio', { project_id: currentProjectId, audio_path: audioPath });
}

async function exportProject(outputFormat) {
    const fmt = outputFormat || 'mp4';
    return videoRequest(`/export/${currentProjectId}?format=${encodeURIComponent(fmt)}`, {
        project_id: currentProjectId,
        output_format: fmt,
    });
}

async function uploadEditorFile(file) {
    const form = new FormData();
    form.append('file', file);
    const response = await fetch(`${VIDEO_API}/upload`, { method: 'POST', body: form });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || data.error || 'Upload failed');
    return data;
}

window.NIBVOKEditor = {
    createEditorProject,
    addEditorClip,
    splitClip,
    trimClip,
    deleteClip,
    undoEdit,
    addAudioTrack,
    exportProject,
    uploadEditorFile,
    get projectId() { return currentProjectId; },
};
