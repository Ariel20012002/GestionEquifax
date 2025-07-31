import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContratosporgenerarComponent } from './contratosporgenerar.component';

describe('ContratosporgenerarComponent', () => {
  let component: ContratosporgenerarComponent;
  let fixture: ComponentFixture<ContratosporgenerarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ContratosporgenerarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContratosporgenerarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
