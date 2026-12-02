import React, { useState } from "react";
import {
  Box,
  Typography,
  Alert,
  Switch,
  FormControlLabel,
} from "@mui/material";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { IReminderConfig } from "../../models";
import { ConfigService } from "../../services";
import { Button, TextField, Dropdown, Card, Chip, RichText } from "../../control";
import { themeColor } from '../../theme/theme';

export interface IConfigReminderViewProps {
  onRefresh?: () => void;
}

export const ConfigReminderView: React.FC<IConfigReminderViewProps> = ({
  onRefresh,
}) => {
  const [config, setConfig] = useState<IReminderConfig>(
    ConfigService.getConfig(),
  );
  const [selectedTemplateKey, setSelectedTemplateKey] = useState<
    "targetDateChanged" | "deadlineReminder" | "consolidatedAdminSummary"
  >("targetDateChanged");

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleIntervalChange = (idx: number, days: number) => {
    const updated = [...config.intervalsInDays];
    updated[idx] = days;
    setConfig((prev) => ({ ...prev, intervalsInDays: updated }));
  };

  const handleTemplateChange = (field: "subject" | "body", value: string) => {
    setConfig((prev) => ({
      ...prev,
      templates: {
        ...prev.templates,
        [selectedTemplateKey]: {
          ...prev.templates[selectedTemplateKey],
          [field]: value,
        },
      },
    }));
  };

  const handleSaveAll = () => {
    ConfigService.saveConfig(config);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
    if (onRefresh) onRefresh();
  };

  const activeTemplate = config.templates[selectedTemplateKey];

  return (
    <Box
      sx={{
        p: 1.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.25,
        height: "100%",
        overflowY: "auto",
      }}
    >
      {/* Top Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography
            variant="h2"
            sx={{ fontSize: "1.15rem", fontWeight: 700, color: themeColor("#034638") }}
          >
            Configurations & Notification Reminders
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: themeColor("#53565A"), fontSize: "0.72rem" }}
          >
            Maintain automated notification rules, reminder intervals before
            Target Dates, and email templates.
          </Typography>
        </Box>

        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAll}
          startIcon={<SaveOutlinedIcon sx={{ fontSize: 16 }} />}
          sx={{ backgroundColor: themeColor("#034638", 'surface'), fontSize: "0.75rem" }}
        >
          Save Configuration
        </Button>
      </Box>

      {savedSuccess && (
        <Alert severity="success" sx={{ py: 0.25, fontSize: "0.75rem" }}>
          Configuration settings and reminder templates successfully saved.
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "5fr 7fr" },
          gap: 1.25,
        }}
      >
        {/* Reminder Intervals Card */}
        <Card
          title={
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <AccessTimeOutlinedIcon sx={{ fontSize: 18, color: themeColor("#034638") }} />
              <span>Target Date Reminder Intervals</span>
            </Box>
          }
          subtitle="Configurable alerts sent to Risk Owners prior to Target Date"
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Alert severity="info" sx={{ py: 0.25, fontSize: "0.72rem" }}>
              Default agreed schedule: 3 months (90 days), 1 month (30 days),
              and 2 weeks (14 days).
            </Alert>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontSize: "0.785rem" }}
                >
                  1st Reminder (Long Range):
                </Typography>
                <Box sx={{ width: { xs: 120, sm: 140 } }}>
                  <TextField
                    type="number"
                    value={config.intervalsInDays[0] || 90}
                    onChange={(e) =>
                      handleIntervalChange(0, parseInt(e.target.value, 10))
                    }
                    placeholder="Days before"
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontSize: "0.785rem" }}
                >
                  2nd Reminder (Medium Range):
                </Typography>
                <Box sx={{ width: { xs: 120, sm: 140 } }}>
                  <TextField
                    type="number"
                    value={config.intervalsInDays[1] || 30}
                    onChange={(e) =>
                      handleIntervalChange(1, parseInt(e.target.value, 10))
                    }
                    placeholder="Days before"
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontSize: "0.785rem" }}
                >
                  3rd Reminder (Final Urgent):
                </Typography>
                <Box sx={{ width: { xs: 120, sm: 140 } }}>
                  <TextField
                    type="number"
                    value={config.intervalsInDays[2] || 14}
                    onChange={(e) =>
                      handleIntervalChange(2, parseInt(e.target.value, 10))
                    }
                    placeholder="Days before"
                  />
                </Box>
              </Box>
            </Box>

            <Box sx={{ mt: 1, pt: 1, borderTop: themeColor("1px solid #EDF2F7", 'border') }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  fontSize: "0.785rem",
                  color: themeColor("#034638"),
                  mb: 0.5,
                }}
              >
                General System Rules
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={config.applicableSettings.allowOverdueReminders}
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        applicableSettings: {
                          ...prev.applicableSettings,
                          allowOverdueReminders: e.target.checked,
                        },
                      }))
                    }
                    color="primary"
                  />
                }
                label={
                  <Typography sx={{ fontSize: "0.75rem" }}>
                    Send overdue escalation reminders
                  </Typography>
                }
              />
              <FormControlLabel
                control={
                  <Switch
                    size="small"
                    checked={
                      config.applicableSettings.requireEvidenceForClosure
                    }
                    onChange={(e) =>
                      setConfig((prev) => ({
                        ...prev,
                        applicableSettings: {
                          ...prev.applicableSettings,
                          requireEvidenceForClosure: e.target.checked,
                        },
                      }))
                    }
                    color="primary"
                  />
                }
                label={
                  <Typography sx={{ fontSize: "0.75rem" }}>
                    Require evidence attachment for risk closure
                  </Typography>
                }
              />
            </Box>
          </Box>
        </Card>

        {/* Email Notification Templates Card */}
        <Card
          title={
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <MarkEmailReadOutlinedIcon
                sx={{ fontSize: 18, color: themeColor("#034638") }}
              />
              <span>Automated Email Notification Templates</span>
            </Box>
          }
          subtitle="Configure recipient roles and body text for each triggered scenario"
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Dropdown
              label="Notification Scenario"
              value={selectedTemplateKey}
              onChange={(v) => setSelectedTemplateKey(v as any)}
              options={[
                {
                  value: "targetDateChanged",
                  label: "1. Target Date Changed (Alert to Risk Owner)",
                },
                {
                  value: "deadlineReminder",
                  label:
                    "2. Configured Deadline Reminder (To Owner & Action Owners)",
                },
                {
                  value: "consolidatedAdminSummary",
                  label: "3. Consolidated Administrator Digest",
                },
              ]}
            />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, fontSize: "0.72rem", color: themeColor("#374151") }}
              >
                Recipients (To):
              </Typography>
              <Box sx={{ display: "flex", gap: 0.5 }}>
                {activeTemplate.toRoles.map((r) => (
                  <Chip
                    key={r}
                    label={r}
                    size="small"
                    customBg={themeColor("#E8F5E9", 'surface')}
                    customColor={themeColor("#034638")}
                  />
                ))}
              </Box>
              {activeTemplate.ccRoles.length > 0 && (
                <>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      color: themeColor("#374151"),
                      ml: 1,
                    }}
                  >
                    CC:
                  </Typography>
                  <Box sx={{ display: "flex", gap: 0.5 }}>
                    {activeTemplate.ccRoles.map((r) => (
                      <Chip
                        key={r}
                        label={r}
                        size="small"
                        customBg={themeColor("#F1F5F9", 'surface')}
                        customColor={themeColor("#475569")}
                      />
                    ))}
                  </Box>
                </>
              )}
            </Box>

            <TextField
              label="Email Subject"
              value={activeTemplate.subject}
              onChange={(e) => handleTemplateChange("subject", e.target.value)}
              fullWidth
            />

            <RichText
              label="Email Template Body"
              value={activeTemplate.body}
              onChange={(html) => handleTemplateChange("body", html)}
              minHeight={160}
            />

            <Typography
              variant="caption"
              sx={{ color: themeColor("#64748B"), fontSize: "0.68rem" }}
            >
              Tokens supported: {"{Risk ID}"}, {"{Risk Owner}"}, {"{Old Date}"},{" "}
              {"{New Date}"}, {"{Changed By}"}, {"{Change Reason}"},{" "}
              {"{Target Date}"}, {"{Interval}"}.
            </Typography>
          </Box>
        </Card>
      </Box>
    </Box>
  );
};

export default ConfigReminderView;
