import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { SqlRunner } from '@/components/sql/SqlRunner';
import { useThemeColors } from '@/hooks/useThemeColors';
import { readCachedSeedSql, writeCachedSeedSql } from '@/lib/offline-cache';
import sampleDatabases from '@/assets/data/sample-databases.json';

type SampleDb = {
  id: string;
  title: string;
  script: string;
  starterQuery: string;
};

const OFFLINE_SAMPLES = [
  {
    labelKey: 'sql.sampleLit',
    sql: 'SELECT 1 AS ok, "offline" AS mode;',
  },
  {
    labelKey: 'sql.sampleFromCache',
    sql: 'SELECT COUNT(*) AS table_count FROM sqlite_master WHERE type = "table";',
  },
] as const;

const DEFAULT_SQL = 'SELECT 1 AS ok;';

export default function SqlPlaygroundScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const params = useLocalSearchParams<{
    sql?: string;
    seedSql?: string;
    fromTrack?: string;
    fromSlug?: string;
  }>();
  const samples = sampleDatabases as SampleDb[];
  const shop = samples.find((s) => s.id === 'shop');

  const paramSql =
    typeof params.sql === 'string' && params.sql.trim()
      ? decodeURIComponent(params.sql)
      : null;
  const paramSeed =
    typeof params.seedSql === 'string' && params.seedSql.trim()
      ? decodeURIComponent(params.seedSql)
      : null;
  const fromLesson =
    params.fromTrack && params.fromSlug
      ? `${params.fromTrack}/${params.fromSlug}`
      : null;

  const [seedSql, setSeedSql] = useState<string | undefined>(
    paramSeed ?? shop?.script
  );
  const [initialSql, setInitialSql] = useState(paramSql ?? shop?.starterQuery ?? DEFAULT_SQL);

  useEffect(() => {
    void (async () => {
      if (paramSeed) {
        setSeedSql(paramSeed);
        await writeCachedSeedSql(paramSeed);
        return;
      }
      const cached = await readCachedSeedSql();
      if (!shop?.script && cached) {
        setSeedSql(cached);
      } else if (shop?.script) {
        await writeCachedSeedSql(shop.script);
      }
    })();
  }, [shop?.script, paramSeed]);

  return (
    <Screen scroll padBottom={100}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 8 }}>
        {t('nav.sqlPlayground')}
      </Text>
      {fromLesson ? (
        <Text style={{ color: colors.muted, marginBottom: 8 }}>
          {t('tryIt.sqlFromLesson', { lesson: fromLesson })}
        </Text>
      ) : null}
      <Text style={{ color: colors.muted, marginBottom: 12 }}>{t('sql.playgroundHint')}</Text>

      <Text style={{ color: colors.muted, fontWeight: '600', marginBottom: 8 }}>
        {t('sql.offlineSamples')}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {OFFLINE_SAMPLES.map((item) => (
          <Pressable
            key={item.labelKey}
            onPress={() => setInitialSql(item.sql)}
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 12 }}>{t(item.labelKey)}</Text>
          </Pressable>
        ))}
        {shop ? (
          <Pressable
            onPress={() => {
              setSeedSql(shop.script);
              setInitialSql(shop.starterQuery);
              void writeCachedSeedSql(shop.script);
            }}
            style={{
              borderWidth: 1,
              borderColor: colors.primary,
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: colors.primary, fontSize: 12 }}>{shop.title}</Text>
          </Pressable>
        ) : null}
      </View>

      <SqlRunner
        key={`${seedSql?.length ?? 0}-${initialSql}`}
        initialSql={initialSql}
        seedSql={seedSql}
      />
    </Screen>
  );
}