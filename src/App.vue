<script>
export default {
  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: 'health-bank-env',
      traceUser: true
    })
  }
}
</script>

<style>
page { background: var(--color-bg); }
</style>
