import {ComponentFixture, TestBed} from '@angular/core/testing';
import { ProxyTestAppComponent} from "./ProxyTestApp.component";
import {TranslateLoader, TranslateModule} from "@ngx-translate/core";
import {Observable, of} from "rxjs";

describe('ProxyTestAppComponent', () => {
  let fixture: ComponentFixture<ProxyTestAppComponent>;
  let component: ProxyTestAppComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProxyTestAppComponent],
      imports: [TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader, useValue: {
            getTranslation(): Observable<Record<string, string>> {
              return of({});
            }
          }
        }
      })],
    }).compileComponents();

    fixture = TestBed.createComponent(ProxyTestAppComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
