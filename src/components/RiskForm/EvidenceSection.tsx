import React, { useRef, useState } from 'react';
import { Box, Typography, Paper, IconButton, Tooltip, Chip } from '@mui/material';
import AddLinkIcon from '@mui/icons-material/AddLink';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import LinkIcon from '@mui/icons-material/Link';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import { IEvidenceAttachment, IUser } from '../../models';
import { RiskService } from '../../services';
import { Button, Dialog, TextField, readLimitedFile, toSafeUrl } from '../../control';
import { themeColor } from '../../theme/theme';

export interface IEvidenceSectionProps {
  riskId: string | null; // null for a new risk: attachments stay in the form and are saved with the record
  attachments: IEvidenceAttachment[];
  currentUser: IUser;
  onChange: (attachments: IEvidenceAttachment[]) => void;
  compact?: boolean;
}

export const EvidenceSection: React.FC<IEvidenceSectionProps> = ({
  riskId,
  attachments,
  currentUser,
  onChange,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkName, setLinkName] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState('');

  const closeLinkDialog = () => {
    setLinkDialogOpen(false);
    setLinkName('');
    setLinkUrl('');
    setLinkError('');
  };

  const addAttachment = (input: Pick<IEvidenceAttachment, 'type' | 'name' | 'url'>) => {
    if (riskId) {
      const res = RiskService.addEvidence(riskId, input, currentUser);
      if (res.success && res.attachments) onChange(res.attachments);
    } else {
      onChange([...attachments, RiskService.buildEvidenceAttachment(input, currentUser)]);
    }
  };

  const handleAddLink = () => {
    const url = toSafeUrl(linkUrl);
    if (!url) {
      setLinkError('Enter a valid link (http, https, mailto or tel).');
      return;
    }
    addAttachment({ type: 'link', name: linkName.trim() || url, url });
    closeLinkDialog();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const dataUrl = await readLimitedFile(file);
    if (!dataUrl) return;

    addAttachment({ type: 'file', name: file.name, url: dataUrl });
  };

  const handleRemove = (attachment: IEvidenceAttachment) => {
    if (!window.confirm(`Remove "${attachment.name}" from the evidence?`)) return;
    if (riskId) {
      const res = RiskService.removeEvidence(riskId, attachment.id);
      if (res.success && res.attachments) onChange(res.attachments);
    } else {
      onChange(attachments.filter((a) => a.id !== attachment.id));
    }
  };

  const fileInput = <input ref={fileInputRef} type="file" hidden onChange={handleFileSelected} />;

  const fullLayout = (
    <Paper elevation={0} sx={{ p: 1.25, border: themeColor('1px solid #CBD5E1', 'border'), borderRadius: 2, backgroundColor: themeColor('#F8FAF9', 'surface') }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, mb: 0.75 }}>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.8rem' }}>
              Evidence ({attachments.length})
            </Typography>
            <Typography variant="caption" sx={{ color: themeColor('#64748B'), fontSize: '0.68rem' }}>
              Attach links to documents or upload files (max 1 MB each).
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddLinkIcon sx={{ fontSize: 14 }} />}
              onClick={() => setLinkDialogOpen(true)}
              sx={{ fontSize: '0.72rem' }}
            >
              Add link
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<UploadFileIcon sx={{ fontSize: 14 }} />}
              onClick={() => fileInputRef.current?.click()}
              sx={{ fontSize: '0.72rem' }}
            >
              Upload file
            </Button>
            {fileInput}
          </Box>
        </Box>

        {attachments.length === 0 && (
          <Typography variant="body2" sx={{ color: themeColor('#9CA3AF'), fontStyle: 'italic', fontSize: '0.75rem' }}>
            No evidence attached yet.
          </Typography>
        )}

        {attachments.length > 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {attachments.map((a) => (
              <Box
                key={a.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1,
                  py: 0.5,
                  border: themeColor('1px solid #E2E8F0', 'border'),
                  borderRadius: 1.5,
                  backgroundColor: themeColor('#FFFFFF', 'surface'),
                }}
              >
                {a.type === 'file' ? (
                  <InsertDriveFileOutlinedIcon sx={{ fontSize: 16, color: themeColor('#034638') }} />
                ) : (
                  <LinkIcon sx={{ fontSize: 16, color: themeColor('#034638') }} />
                )}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    component="a"
                    href={a.url}
                    target={a.type === 'link' ? '_blank' : undefined}
                    rel={a.type === 'link' ? 'noopener noreferrer' : undefined}
                    download={a.type === 'file' ? a.name : undefined}
                    variant="caption"
                    sx={{
                      display: 'block',
                      color: themeColor('#034638'),
                      fontWeight: 600,
                      fontSize: '0.75rem',
                      textDecoration: 'none',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {a.name}
                  </Typography>
                  {(a.addedBy || a.addedAt) && (
                    <Typography variant="caption" sx={{ color: themeColor('#94A3B8'), fontSize: '0.64rem' }}>
                      {[a.addedBy, a.addedAt].filter(Boolean).join(' • ')}
                    </Typography>
                  )}
                </Box>
                {a.type === 'link' && <OpenInNewIcon sx={{ fontSize: 12, color: themeColor('#034638') }} />}
                <Tooltip title="Remove">
                  <IconButton size="small" onClick={() => handleRemove(a)} aria-label={`Remove ${a.name}`}>
                    <DeleteOutlineIcon sx={{ fontSize: 16, color: themeColor('#8A1538') }} />
                  </IconButton>
                </Tooltip>
              </Box>
            ))}
          </Box>
        )}
    </Paper>
  );

  const linkDialog = (
      <Dialog
        open={linkDialogOpen}
        onClose={closeLinkDialog}
        title="Add Evidence Link"
        subtitle="Link to a document, SharePoint item or web page"
        maxWidth="sm"
        actions={
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', width: '100%' }}>
            <Button variant="outlined" onClick={closeLinkDialog}>
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleAddLink}
              disabled={!linkUrl.trim()}
              sx={{ backgroundColor: themeColor('#034638', 'surface') }}
            >
              Add link
            </Button>
          </Box>
        }
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
          <TextField
            label="Display name (optional)"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            placeholder="e.g., SIEM integration plan"
            fullWidth
          />
          <TextField
            label="Link URL"
            value={linkUrl}
            onChange={(e) => {
              setLinkUrl(e.target.value);
              setLinkError('');
            }}
            placeholder="https://qf.sharepoint.com/..."
            requiredMark
            error={Boolean(linkError)}
            helperText={linkError}
            autoFocus
            fullWidth
          />
        </Box>
      </Dialog>
  );

  if (!compact) {
    return (
      <>
        {fullLayout}
        {linkDialog}
      </>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, color: themeColor('#034638'), fontSize: '0.75rem', mr: 0.5 }}>
          Evidence ({attachments.length})
        </Typography>
        <Button
          size="small"
          variant="outlined"
          startIcon={<LinkIcon sx={{ fontSize: 13 }} />}
          onClick={() => setLinkDialogOpen(true)}
          sx={{ fontSize: '0.7rem', py: 0, minHeight: 24 }}
        >
          Link
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<UploadFileIcon sx={{ fontSize: 13 }} />}
          onClick={() => fileInputRef.current?.click()}
          sx={{ fontSize: '0.7rem', py: 0, minHeight: 24 }}
        >
          File
        </Button>
        {fileInput}
        {attachments.map((a) => (
          <Chip
            key={a.id}
            size="small"
            icon={a.type === 'file' ? <InsertDriveFileOutlinedIcon /> : <LinkIcon />}
            label={a.name}
            component="a"
            href={a.url}
            target={a.type === 'link' ? '_blank' : undefined}
            rel={a.type === 'link' ? 'noopener noreferrer' : undefined}
            clickable
            onDelete={() => handleRemove(a)}
            title={[a.addedBy, a.addedAt].filter(Boolean).join(' • ')}
            sx={{ maxWidth: 220, fontSize: '0.7rem', height: 24, backgroundColor: themeColor('#FFFFFF', 'surface') }}
          />
        ))}
      </Box>
      {linkDialog}
    </>
  );
};

export default EvidenceSection;
