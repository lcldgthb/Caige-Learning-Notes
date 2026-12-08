import copy,unittest
from build import load,validate_day,artifacts
from merge_day import merge
class JournalTests(unittest.TestCase):
    def setUp(self): self.d=load()['days'][0]
    def test_repeat_is_idempotent(self):
        once=merge(self.d,self.d)
        self.assertEqual(merge(once,self.d),once)
        self.assertEqual(len(once['entries']),len(self.d['entries']))
    def test_conflict_does_not_overwrite(self):
        inc=copy.deepcopy(self.d);inc['entries'][0]['status']='planned'
        original=copy.deepcopy(self.d)
        with self.assertRaises(ValueError):merge(self.d,inc)
        self.assertEqual(self.d,original)
    def test_append_retains_history(self):
        inc=copy.deepcopy(self.d);inc['entries'][0]['id']='new-evidence';inc['entries']=inc['entries'][:1]
        out=merge(self.d,inc)
        self.assertEqual(len(out['entries']),len(self.d['entries'])+1)
    def test_missing_evidence_rejected(self):
        inc=copy.deepcopy(self.d);inc['entries'][0]['evidence']=[]
        with self.assertRaises(AssertionError):validate_day(inc)
    def test_html_script_escape(self):
        data=load(); data['days'][0]['entries'][0]['title']='</script><script>alert(1)</script>'
        html=artifacts(data)['index.html']
        self.assertNotIn('</script><script>alert(1)',html)
if __name__=='__main__':unittest.main()
