import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratogeneradoComponent } from './contratogenerado.component';

describe('ContratogeneradoComponent', () => {
  let component: ContratogeneradoComponent;
  let fixture: ComponentFixture<ContratogeneradoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContratogeneradoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContratogeneradoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
