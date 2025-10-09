import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BasedatosComponent } from './basedatos.component';

describe('BasedatosComponent', () => {
  let component: BasedatosComponent;
  let fixture: ComponentFixture<BasedatosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasedatosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BasedatosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
