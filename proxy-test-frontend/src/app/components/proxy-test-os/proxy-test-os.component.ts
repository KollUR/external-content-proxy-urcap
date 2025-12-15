import {ChangeDetectionStrategy, Component} from '@angular/core';
import {
  OperatorScreenPresenter
} from '@universal-robots/contribution-api';


@Component({
  templateUrl: './proxy-test-os.component.html',
  styleUrls: ['./proxy-test-os.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ProxyTestOsComponent implements OperatorScreenPresenter {
  // Minimal operator screen - proxy functionality is in Application Node
}
