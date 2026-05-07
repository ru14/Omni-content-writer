const STATES = {
  NEW: 'NEW',
  PROCESSING: 'PROCESSING',
  REVIEW_REQUIRED: 'REVIEW_REQUIRED',
  COMMENTED: 'COMMENTED',
  REVISION_REQUIRED: 'REVISION_REQUIRED',
  APPROVED: 'APPROVED',
  ARCHIVED: 'ARCHIVED',
  FAILED: 'FAILED'
};

function processEditorialQueue() {
  const props = PropertiesService.getScriptProperties();
  const sourceFolderId = props.getProperty('SOURCE_FOLDER_ID');
  const archiveFolderId = props.getProperty('ARCHIVE_FOLDER_ID');
  const failureFolderId = props.getProperty('FAILURE_FOLDER_ID');
  const endpoint = props.getProperty('MCP_ENDPOINT');
  const secret = props.getProperty('MCP_SHARED_SECRET');

  const folder = DriveApp.getFolderById(sourceFolderId);
  const files = folder.getFilesByType(MimeType.GOOGLE_DOCS);

  while (files.hasNext()) {
    const file = files.next();
    const doc = DocumentApp.openById(file.getId());
    const payload = {
      documentId: file.getId(),
      title: file.getName(),
      content: doc.getBody().getText(),
      state: STATES.NEW,
      comments: []
    };

    try {
      const response = UrlFetchApp.fetch(`${endpoint}/api/revision/process`, {
        method: 'post',
        contentType: 'application/json',
        headers: { 'x-shared-secret': secret },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });

      const body = JSON.parse(response.getContentText());
      if (response.getResponseCode() >= 300) {
        throw new Error(body.error || 'MCP request failed');
      }

      const revisedDoc = DocumentApp.create(`${file.getName()} - Revised`);
      revisedDoc.getBody().setText(body.rewritten);
      DriveApp.getFileById(revisedDoc.getId()).moveTo(DriveApp.getFolderById(archiveFolderId));
      file.moveTo(DriveApp.getFolderById(archiveFolderId));
    } catch (error) {
      Logger.log(error.message);
      file.moveTo(DriveApp.getFolderById(failureFolderId));
    }
  }
}

function scheduleQueueTrigger() {
  ScriptApp.newTrigger('processEditorialQueue').timeBased().everyMinutes(10).create();
}
