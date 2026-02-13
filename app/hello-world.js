angular.module('helloWorldApp', [])
  .controller('HelloController', function() {
    var ctrl = this;
    ctrl.message = 'Hello World!';
    ctrl.userInput = '';
  });