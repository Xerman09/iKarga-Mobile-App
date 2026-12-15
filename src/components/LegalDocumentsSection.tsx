import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FileText, ShieldCheck, X } from 'lucide-react-native';
import { LEGAL_DOCUMENTS, LegalDocument } from '../data/legalDocuments';
import { useTheme } from '../theme/ThemeContext';

export function LegalDocumentsSection() {
  const { colors } = useTheme();
  const [activeDoc, setActiveDoc] = useState<LegalDocument | null>(null);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
      ]}
    >
      <View style={styles.headerRow}>
        <ShieldCheck size={18} color={colors.brandPrimary} />
        <Text style={[styles.heading, { color: colors.textPrimary }]}>
          Legal & RA 10173 Privacy
        </Text>
      </View>
      <Text style={[styles.caption, { color: colors.textSecondary }]}>
        DPO Contact: dpo@ikarga.ph (USIntellix Compliance Office)
      </Text>

      <View style={styles.list}>
        {LEGAL_DOCUMENTS.map((doc) => (
          <Pressable
            key={doc.id}
            onPress={() => setActiveDoc(doc)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${doc.title}`}
            style={[
              styles.rowButton,
              { backgroundColor: colors.bgCanvas, borderColor: colors.borderSubtle },
            ]}
          >
            <FileText size={16} color={colors.brandAccent} />
            <Text style={[styles.rowText, { color: colors.textPrimary }]}>{doc.title}</Text>
          </Pressable>
        ))}
      </View>

      <Modal
        visible={activeDoc !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setActiveDoc(null)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              { backgroundColor: colors.bgSurface, borderColor: colors.borderSubtle },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {activeDoc?.title}
              </Text>
              <Pressable
                onPress={() => setActiveDoc(null)}
                accessibilityRole="button"
                accessibilityLabel="Close legal document"
                style={styles.closeBtn}
              >
                <X size={20} color={colors.textPrimary} />
              </Pressable>
            </View>
            <Text style={[styles.effective, { color: colors.textSecondary }]}>
              Effective {activeDoc?.effectiveDate}
            </Text>
            <ScrollView style={styles.modalScroll}>
              {activeDoc?.sections.map((section) => (
                <View key={section.heading} style={styles.sectionBlock}>
                  <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>
                    {section.heading}
                  </Text>
                  <Text style={[styles.sectionBody, { color: colors.textSecondary }]}>
                    {section.body}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
  },
  caption: {
    marginTop: 4,
    fontSize: 12,
    marginBottom: 12,
  },
  list: {
    gap: 8,
  },
  rowButton: {
    minHeight: 46,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  effective: {
    fontSize: 12,
    marginBottom: 12,
  },
  modalScroll: {
    marginTop: 4,
  },
  sectionBlock: {
    marginBottom: 14,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  sectionBody: {
    fontSize: 13,
    lineHeight: 20,
  },
});
