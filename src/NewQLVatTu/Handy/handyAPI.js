const KJS = { 
  Scanner: {}, 
  Notification: (function () {
    const startVibrator = function (onPeriod, offPeriod, repeatCount) {
      return _notificationUtil.startVibrator(onPeriod, offPeriod, repeatCount);
    };
    const stopVibrator = function () {
      _notificationUtil.stopVibrator();
    };
    const startLed = function (color, onPeriod, offPeriod, repeatCount) {
      return _notificationUtil.startLed(color, onPeriod, offPeriod, repeatCount);
    };
    const stopLed = function () {
      _notificationUtil.stopLed();
    };
    const startBuzzer = function (tone, onPeriod, offPeriod, repeatCount) {
      return _notificationUtil.startBuzzer(tone, onPeriod, offPeriod, repeatCount);
    };
    const stopBuzzer = function () {
      _notificationUtil.stopBuzzer();
    };
    return {
      startVibrator,
      stopVibrator,
      startLed,
      stopLed,
      startBuzzer,
      stopBuzzer,
    };
  })(),
  File: {},
  FTP: {},
  DeviceInfo: {},
  LicenceInfo: {}
};

export default KJS;
