import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratovendidoComponent } from './contratovendido.component';

describe('ContratovendidoComponent', () => {
  let component: ContratovendidoComponent;
  let fixture: ComponentFixture<ContratovendidoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContratovendidoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContratovendidoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
