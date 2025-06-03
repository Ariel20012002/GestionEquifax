import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TipotelefonoComponent } from './tipotelefono.component';

describe('TipotelefonoComponent', () => {
  let component: TipotelefonoComponent;
  let fixture: ComponentFixture<TipotelefonoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TipotelefonoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TipotelefonoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
