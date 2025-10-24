import React from 'react';
import { Linking, Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

type Props = { text: string };

// Very small, dependency-free Markdown renderer for common patterns
// Supports: paragraphs, inline **bold** and *italic*, `inline code`,
// code fences ```...```, bullet/numbered lists, and [links](https://).
export default function Markdown({ text }: Props) {
  const { theme } = useTheme();
  const lines = text.split(/\r?\n/);
  const blocks: Array<{ type: 'p' | 'li' | 'code'; content: string }[]> = [] as any;

  let inCode = false;
  let codeBuffer: string[] = [];
  const out: Array<{ type: 'p' | 'li' | 'code'; content: string }> = [];

  const flushCode = () => {
    if (codeBuffer.length) {
      out.push({ type: 'code', content: codeBuffer.join('\n') });
      codeBuffer = [];
    }
  };

  for (const raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (line.trim().startsWith('```')) {
      if (inCode) {
        flushCode();
        inCode = false;
      } else {
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeBuffer.push(line);
      continue;
    }
    const isList = /^\s*([*\-]|\d+\.)\s+/.test(line);
    if (isList) {
      out.push({ type: 'li', content: line.replace(/^\s*([*\-]|\d+\.)\s+/, '') });
    } else if (line.trim() === '') {
      out.push({ type: 'p', content: '' });
    } else {
      out.push({ type: 'p', content: line });
    }
  }

  const renderInline = (t: string, key: string | number) => {
    // links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0; let m: RegExpExecArray | null;
    while ((m = linkRegex.exec(t))) {
      if (m.index > lastIndex) parts.push(formatInline(t.slice(lastIndex, m.index), `${key}-pre-${lastIndex}`));
      const label = m[1]; const url = m[2];
      parts.push(
        <Text key={`${key}-link-${m.index}`} style={[styles.link, { color: theme.colors.primary }]}
              onPress={() => Linking.openURL(url)}>
          {label}
        </Text>
      );
      lastIndex = m.index + m[0].length;
    }
    if (lastIndex < t.length) parts.push(formatInline(t.slice(lastIndex), `${key}-tail`));
    return <Text style={{ color: theme.colors.text }}>{parts}</Text>;
  };

  const formatInline = (t: string, key: string | number) => {
    // bold and italic and inline code
    // order: code -> bold -> italic
    // code `...`
    const chunks: React.ReactNode[] = [];
    const codeSplit = t.split(/(`[^`]+`)/g);
    codeSplit.forEach((seg, i) => {
      if (/^`[^`]+`$/.test(seg)) {
        chunks.push(
          <Text key={`${key}-c-${i}`} style={styles.codeInline}>{seg.slice(1, -1)}</Text>
        );
      } else {
        // bold **text**
        const bSplit = seg.split(/(\*\*[^*]+\*\*)/g);
        bSplit.forEach((bseg, j) => {
          if (/^\*\*[^*]+\*\*$/.test(bseg)) {
            chunks.push(<Text key={`${key}-b-${i}-${j}`} style={styles.bold}>{bseg.slice(2, -2)}</Text>);
          } else {
            // italic *text*
            const iSplit = bseg.split(/(\*[^*]+\*)/g);
            iSplit.forEach((iseg, k) => {
              if (/^\*[^*]+\*$/.test(iseg)) {
                chunks.push(<Text key={`${key}-i-${i}-${j}-${k}`} style={styles.italic}>{iseg.slice(1, -1)}</Text>);
              } else if (iseg) {
                chunks.push(<Text key={`${key}-t-${i}-${j}-${k}`}>{iseg}</Text>);
              }
            });
          }
        });
      }
    });
    return <Text style={{ color: theme.colors.text }}>{chunks}</Text>;
  };

  return (
    <View>
      {out.map((b, idx) => {
        if (b.type === 'code') {
          return (
            <View key={`c-${idx}`} style={[styles.codeBlock, { backgroundColor: theme.mode === 'dark' ? '#1f1f1f' : '#F3F4F6', borderColor: theme.colors.border }]}> 
              <Text style={[styles.codeText, { color: theme.colors.text }]}>{b.content}</Text>
            </View>
          );
        }
        if (b.type === 'li') {
          return (
            <View key={`l-${idx}`} style={styles.liRow}>
              <Text style={[styles.bullet, { color: theme.colors.text }]}>• </Text>
              <View style={{ flex: 1 }}>{renderInline(b.content, `li-${idx}`)}</View>
            </View>
          );
        }
        // paragraph
        return (
          <View key={`p-${idx}`} style={{ marginBottom: 6 }}>
            {b.content ? renderInline(b.content, `p-${idx}`) : <Text> </Text>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  codeInline: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }), backgroundColor: '#00000011', paddingHorizontal: 4, borderRadius: 4 },
  codeBlock: { borderWidth: StyleSheet.hairlineWidth, padding: 10, borderRadius: 8, marginBottom: 8 },
  codeText: { fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace' }) },
  liRow: { flexDirection: 'row', marginBottom: 4 },
  bullet: { fontSize: 16, lineHeight: 22 },
  link: { textDecorationLine: 'underline' },
});

