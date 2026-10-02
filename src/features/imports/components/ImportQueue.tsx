import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { CheckCircle2, CircleAlert } from 'lucide-react-native';
import { AppButton, AppText, ProgressBar, Surface } from '@/components/primitives';
import { useImportQueue } from '../hooks/useImportQueue';
import { color, space } from '@/theme';
export function ImportQueue() {
  const queue = useImportQueue();
  const done = queue.jobs.filter(job => ['ready','duplicate','error'].includes(job.status)).length;
  return <View style={styles.root}>{queue.error && <AppText tone="secondary">{queue.error}</AppText>}{queue.jobs.length > 0 && <><AppText variant="h3">{queue.busy ? 'Bringing in your stories' : 'Import complete'}</AppText><ProgressBar progress={done / queue.jobs.length}/><AppText variant="metadata" tone="secondary">{done} of {queue.jobs.length} files processed</AppText>{queue.jobs.map(job => <Surface key={job.id} variant="outlined" style={styles.row}>{job.status==='reading'?<ActivityIndicator color={color.accent.primary}/>:job.status==='error'?<CircleAlert size={20} color={color.status.error}/>:<CheckCircle2 size={20} color={job.status==='queued'?color.text.secondary:color.status.success}/>}<View style={styles.copy}><AppText variant="label" numberOfLines={2}>{job.name}</AppText><AppText variant="bodySmall" tone="secondary">{job.detail}</AppText>{job.status==='error'&&!queue.busy&&<AppButton label="Retry" size="sm" variant="ghost" onPress={()=>queue.retry(job.id)}/>}</View></Surface>)}{queue.busy&&<AppButton label="Cancel remaining imports" variant="ghost" onPress={queue.cancel}/>}</>}</View>;
}
const styles=StyleSheet.create({root:{gap:space[3]},row:{flexDirection:'row',gap:space[3],padding:space[4],alignItems:'center'},copy:{flex:1,gap:space[1]}});
