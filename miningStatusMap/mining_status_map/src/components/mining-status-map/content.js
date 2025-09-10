class ComponentOpeLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件调用'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.ResourceName = ''
    this.ResourceFullPath = ''
    this.OperationStartTime = ''
    this.OperationEndTime = ''
    this.Operationdto = ''
    this.OperationInfo = ''
    this.Content = '组件调用'
    this.Uid = ''
    this.ComponentName = logCfg.zjname
    this.ComponentID = logCfg.zjcode
    this.ComponentAddress = ''
    this.ComponentType = '组件'
  }
}

class LoginLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.Uid = ''
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
  }
}

class PerformanceContent {
  constructor () {
    this.HostIP = ''
    this.UserName = ''
    this.Status = ''
    this.AppName = logCfg.appName
    this.AppCode = logCfg.appKey
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.ModuleName = logCfg.zjname
    this.DateTime = ''
    this.Indicators = ''
    this.PerformanceMsg = ''
    this.Performance = ''
    this.Content = ''
  }
}

class UserOpeContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.ResourceName = ''
    this.ResourceFullPath = ''
    this.OperationStartTime = ''
    this.OperationEndTime = ''
    this.Operationdto = ''
    this.OperationInfo = ''
    this.Content = '用户操作日志'
  }
}

class ErrorLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.ErrorClass = ''
    this.ErrorMessage = ''
  }
}

class IServiceLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.IServiceName = ''
    this.ClientIP = ''
    this.ServerAddress = ''
    this.Remark = ''
    this.Content = '接口调用'
  }
}

class DBOpeLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.ResourceName = ''
    this.ResourceFullPath = ''
    this.OperationStartTime = ''
    this.OperationEndTime = ''
    this.Operationdto = ''
    this.OperationInfo = ''
    this.Content = ''
    this.DBUser = ''
    this.DBIP = ''
    this.DBName = ''
    this.TableName = ''
    this.SQL = ''
    this.Status = ''
  }
}

class BusinessLogContent {
  constructor () {
    this.AppName = logCfg.appName
    this.AppCode = logCfg.appKey
    this.DateTime = ''
    this.Uid = ''
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.ModuleName = logCfg.zjname
    this.BusinessName = ''
    this.BusinessMsg = ''
    this.propertyMap = ''
    this.Content = '业务日志'
    this.Status = ''
  }
}

class TrackLogContent {
  constructor () {
    this.ModuleName = logCfg.zjname
    this.AppCode = logCfg.appKey
    this.Type = '组件'
    this.HostIP = ''
    this.UserName = ''
    this.OrgName = ''
    this.DeptName = ''
    this.DeptFullName = ''
    this.ModuleType = '组件'
    this.ModuleID = logCfg.zjcode
    this.Status = ''
    this.AppName = logCfg.appName
    this.DateTime = ''
    this.ResourceName = ''
    this.ResourceFullPath = ''
    this.OperationStartTime = ''
    this.OperationEndTime = ''
    this.Operationdto = ''
    this.OperationInfo = ''
    this.Content = ''
  }
}

module.exports = {
  ComponentOpeLogContent,
  LoginLogContent,
  PerformanceContent,
  UserOpeContent,
  ErrorLogContent,
  IServiceLogContent,
  DBOpeLogContent,
  BusinessLogContent,
  TrackLogContent
}
